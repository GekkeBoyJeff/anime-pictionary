#!/usr/bin/env node
/*
 * Build script for the app's static data. The app has no backend: everything
 * a round needs is produced here and served as plain JSON from public/.
 *
 * Outputs:
 *   - public/anime-catalog.json     every searchable anime (loaded on start)
 *   - public/anime-characters.json  main characters per anime (loaded in the
 *                                   background, used for hints + portraits)
 *
 * WHAT this does:
 *   1. Downloads manami-project's anime-offline-database (titles, seasons,
 *      MAL ids — the backbone).
 *   2. Enriches every entry with AniList data, 50 MAL ids per GraphQL call:
 *        * title_english + synonyms → search can find "AoT", "JJK", "FMA"
 *        * popularity               → ranking signal for search and the deck
 *        * genres                   → the genre filter
 *        * ranked tags              → drawable things ("volleyball" → a ball),
 *                                     see src/data/drawable-tags.js
 *        * coverImage.extraLarge    → sharp covers on the swipe cards
 *        * isAdult                  → adult titles never enter the catalog
 *        * prequel relation         → lets the deck skip "Season 2" duplicates
 *   3. For every anime with at least CHARACTER_MIN_POPULARITY users, fetches
 *      its top characters (AniList's role + relevance order), with portraits.
 *
 * Considered and rejected: pulling "items" from each show's Fandom wiki.
 * Coverage was ~50%, page names were often obscure ("3R", "Time Walk") and
 * the lookup took minutes per handful of shows. Drawable things now come
 * from ranked AniList tags (src/data/drawable-tags.js) and hand-written hints
 * for the most-picked series (src/data/custom-hints.js).
 *
 * WHY all of this is baked in instead of fetched live: hints must be the
 * same on every visit, must not wait on a third-party API while a player
 * stands on stage, and a convention wifi shares one IP for every device.
 *
 * HOW to run:
 *   - `npm run catalog`. AniList allows ~30 requests/minute, so a full run
 *     takes ~30 minutes. Responses are cached in scripts/.anilist-*.json
 *     (gitignored): an interrupted run resumes, a re-run is nearly instant.
 *   - Delete those cache files before a convention to refresh popularity and
 *     pick up new seasonal shows.
 *
 * NEXT STEPS if needed:
 *   - If AniList blocks the build IP, Kitsu's REST API has the same fields
 *     (titles, popularity, nsfw flag, characters).
 */

import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import { DRAWABLE_TAGS } from "../src/data/drawable-tags.js";

const __dirname = dirname(fileURLToPath(import.meta.url));

const RELEASE_API =
    "https://api.github.com/repos/manami-project/anime-offline-database/releases/latest";
const ASSET_NAME = "anime-offline-database-minified.json";
const CATALOG_PATH = resolve(__dirname, "..", "public", "anime-catalog.json");
const CHARACTERS_PATH = resolve(__dirname, "..", "public", "anime-characters.json");
const MEDIA_CACHE_PATH = resolve(__dirname, ".anilist-cache.json");
const CHARACTER_CACHE_PATH = resolve(__dirname, ".anilist-characters-cache.json");

const ANILIST_ENDPOINT = "https://graphql.anilist.co/";
const ANILIST_BATCH_SIZE = 50;
// AniList advertises 90 req/min but has been running in "degraded" mode at
// 30 req/min for a long time. 2.1s spacing stays under 30 with headroom; the
// 429 handler below honours Retry-After if they tighten it further.
const ANILIST_DELAY_MS = 2100;

const KEEP_TYPES = new Set(["TV", "MOVIE", "ONA", "OVA", "SPECIAL"]);

// Formats that count as "the same story told again" for sequel detection.
// OVAs and specials are side material, so a TV show whose only prequel is an
// OVA (Attack on Titan, Tokyo Ghoul) is still treated as a franchise root.
const STORY_FORMATS = new Set(["TV", "TV_SHORT", "ONA", "MOVIE"]);

const MAX_SYNONYMS = 8;

// Tags below this AniList rank do not describe the show well enough.
const MIN_TAG_RANK = 60;
const MAX_TAGS = 8;

// Characters are fetched for shows at least this well known (~10k shows).
// Below that nobody in a convention audience would guess the drawing anyway.
const CHARACTER_MIN_POPULARITY = 1000;
// Three hints plus one spare for when a portrait is missing.
const CHARACTERS_PER_SHOW = 4;
// Every AniList character portrait lives under this prefix; storing only the
// file name keeps anime-characters.json about 60% smaller.
const CHARACTER_IMAGE_BASE = "https://s4.anilist.co/file/anilistcdn/character/large/";

// Latin script only: synonyms in Thai, Cyrillic or Hanzi never help a Dutch
// convention crowd and they caused false-positive matches in the past.
const LATIN_ONLY = /^[\p{Script=Latin}\p{N}\p{P}\p{Zs}\p{S}]+$/u;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const extractMalId = (anime) => {
    const mal = (anime.sources ?? []).find((s) =>
        s.startsWith("https://myanimelist.net/anime/")
    );
    const match = mal?.match(/\/anime\/(\d+)/);
    return match ? Number.parseInt(match[1], 10) : null;
};

const MEDIA_QUERY = `
    query ($ids: [Int]) {
        Page(page: 1, perPage: ${ANILIST_BATCH_SIZE}) {
            media(idMal_in: $ids, type: ANIME) {
                idMal
                isAdult
                popularity
                genres
                synonyms
                tags { name rank isMediaSpoiler isAdult }
                title { english romaji }
                coverImage { extraLarge color }
                relations {
                    edges {
                        relationType(version: 2)
                        node { idMal type format popularity }
                    }
                }
            }
        }
    }
`;

const CHARACTER_QUERY = `
    query ($ids: [Int]) {
        Page(page: 1, perPage: ${ANILIST_BATCH_SIZE}) {
            media(idMal_in: $ids, type: ANIME) {
                idMal
                characters(sort: [ROLE, RELEVANCE, ID], perPage: ${CHARACTERS_PER_SHOW + 2}) {
                    edges {
                        node {
                            name { full userPreferred }
                            image { large }
                        }
                    }
                }
            }
        }
    }
`;

/**
 * Fetch one batch from AniList. Resolves to an array of media objects, or
 * null when every attempt failed — the caller distinguishes "AniList has no
 * data for these ids" ([]) from "we could not ask" (null).
 */
const fetchAniListBatch = async (query, malIds) => {
    for (let attempt = 0; attempt < 5; attempt++) {
        try {
            const res = await fetch(ANILIST_ENDPOINT, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Accept: "application/json",
                    "User-Agent": "anime-pictionary-catalog-build",
                },
                body: JSON.stringify({ query, variables: { ids: malIds } }),
            });

            if (res.status === 429) {
                const retryAfter = Number.parseInt(res.headers.get("retry-after") ?? "", 10);
                await sleep((Number.isFinite(retryAfter) ? retryAfter : 30) * 1000);
                continue;
            }
            if (!res.ok) {
                await sleep(2000 * (attempt + 1));
                continue;
            }

            const json = await res.json();
            if (json?.errors) {
                await sleep(2000 * (attempt + 1));
                continue;
            }
            return json?.data?.Page?.media ?? [];
        } catch {
            await sleep(3000 * (attempt + 1));
        }
    }
    return null;
};

const loadCache = async (path) => {
    try {
        return JSON.parse(await readFile(path, "utf-8"));
    } catch {
        return {};
    }
};

const saveCache = (path, cache) => writeFile(path, JSON.stringify(cache), "utf-8");

/**
 * The most popular story-format prequel/parent, as { mal_id, popularity }.
 * The deck uses it to hide "Season 2" when "Season 1" is already in the pool.
 */
const pickPrequel = (m) => {
    const candidates = (m.relations?.edges ?? [])
        .filter(
            (e) =>
                (e.relationType === "PREQUEL" || e.relationType === "PARENT") &&
                e.node?.type === "ANIME" &&
                e.node?.idMal &&
                STORY_FORMATS.has(e.node.format)
        )
        .sort((a, b) => (b.node.popularity ?? 0) - (a.node.popularity ?? 0));
    const best = candidates[0]?.node;
    return best ? { mal_id: best.idMal, popularity: best.popularity ?? 0 } : null;
};

/** Strip a media object down to what the catalog keeps, so the cache stays small. */
const compactMedia = (m) => ({
    isAdult: Boolean(m.isAdult),
    popularity: m.popularity ?? null,
    genres: m.genres ?? [],
    tags: (m.tags ?? [])
        .filter((t) => !t.isMediaSpoiler && !t.isAdult && t.rank >= MIN_TAG_RANK)
        .sort((a, b) => b.rank - a.rank)
        .slice(0, MAX_TAGS)
        .map((t) => t.name.toLowerCase()),
    synonyms: m.synonyms ?? [],
    title_english: m.title?.english ?? null,
    cover: m.coverImage?.extraLarge ?? null,
    color: m.coverImage?.color ?? null,
    prequel: pickPrequel(m),
});

/** [name, imageFile] pairs, skipping characters without a real portrait. */
const compactCharacters = (m) =>
    (m.characters?.edges ?? [])
        .map((edge) => ({
            name: edge?.node?.name?.userPreferred ?? edge?.node?.name?.full,
            image: edge?.node?.image?.large ?? "",
        }))
        .filter(
            (c) =>
                c.name &&
                c.image.startsWith(CHARACTER_IMAGE_BASE) &&
                !c.image.endsWith("/default.jpg")
        )
        .slice(0, CHARACTERS_PER_SHOW)
        .map((c) => [c.name, c.image.slice(CHARACTER_IMAGE_BASE.length)]);

const cleanSynonyms = (...lists) => {
    const seen = new Set();
    const out = [];
    for (const s of lists.flat()) {
        const trimmed = s?.trim();
        if (!trimmed || trimmed.length > 60 || !LATIN_ONLY.test(trimmed)) continue;
        const key = trimmed.toLowerCase();
        if (seen.has(key)) continue;
        seen.add(key);
        out.push(trimmed);
    }
    // Short synonyms first: abbreviations like "AoT" are the ones players type.
    return out.sort((a, b) => a.length - b.length).slice(0, MAX_SYNONYMS);
};

const resolveRelease = async () => {
    const res = await fetch(RELEASE_API, { headers: { Accept: "application/vnd.github+json" } });
    if (!res.ok) throw new Error(`Release lookup failed: HTTP ${res.status}`);
    const release = await res.json();
    const asset = (release.assets ?? []).find((a) => a.name === ASSET_NAME);
    if (!asset) throw new Error(`Asset ${ASSET_NAME} not found in ${release.tag_name}`);
    return { tag: release.tag_name, url: asset.browser_download_url };
};

/**
 * Fill `cache` for every id in `malIds` using one AniList query. Cached ids
 * are skipped; ids AniList does not know are stored as `false` so they are
 * not asked again. Returns the number of batches that failed outright.
 */
const enrich = async ({ label, query, malIds, cache, cachePath, compact }) => {
    const missing = malIds.filter((id) => !(id in cache));
    console.log(`→ ${label}: ${malIds.length - missing.length} cached, ${missing.length} to fetch`);

    let failedBatches = 0;
    for (let i = 0; i < missing.length; i += ANILIST_BATCH_SIZE) {
        const ids = missing.slice(i, i + ANILIST_BATCH_SIZE);
        const media = await fetchAniListBatch(query, ids);

        if (media === null) {
            // Leave these ids out of the cache so the next run retries them.
            failedBatches++;
        } else {
            const byId = new Map(media.map((m) => [m.idMal, m]));
            for (const id of ids) {
                const m = byId.get(id);
                cache[id] = m ? compact(m) : false;
            }
        }

        const done = Math.min(i + ANILIST_BATCH_SIZE, missing.length);
        process.stdout.write(`\r   ${done}/${missing.length} · failed batches ${failedBatches}`);

        // Persist every 20 batches so an interrupted run loses little work.
        if ((i / ANILIST_BATCH_SIZE) % 20 === 19) await saveCache(cachePath, cache);
        if (done < missing.length) await sleep(ANILIST_DELAY_MS);
    }
    if (missing.length > 0) process.stdout.write("\n");
    await saveCache(cachePath, cache);
    return failedBatches;
};

const toCatalogEntry = (anime, malId, meta) => ({
    mal_id: malId,
    title: anime.title,
    title_english: meta.title_english,
    synonyms: cleanSynonyms(meta.synonyms, anime.synonyms ?? []),
    type: anime.type,
    episodes: anime.episodes ?? null,
    status: anime.status ?? null,
    year: anime.animeSeason?.year ?? null,
    season: anime.animeSeason?.season ?? null,
    picture: meta.cover ?? anime.picture ?? null,
    color: meta.color,
    genres: meta.genres,
    // Only tags that map to something drawable; rank order is kept, so the
    // most characteristic thing comes first.
    tags: (meta.tags ?? []).filter((t) => t in DRAWABLE_TAGS),
    popularity: meta.popularity,
    prequel: meta.prequel,
});

const writeJson = async (path, value) => {
    const json = JSON.stringify(value);
    await writeFile(path, json, "utf-8");
    console.log(`✓ Wrote ${path} (${(json.length / 1024 / 1024).toFixed(2)} MB)`);
};

const main = async () => {
    console.log("→ Resolving latest manami release…");
    const release = await resolveRelease();
    console.log(`   tag: ${release.tag}`);

    console.log("→ Downloading manami-project catalog…");
    const res = await fetch(release.url);
    if (!res.ok) throw new Error(`Download failed: HTTP ${res.status}`);
    const source = (await res.json())?.data ?? [];
    console.log(`   ${source.length.toLocaleString("en-US")} entries`);

    // manami lists one entry per source cluster; keep the first per MAL id.
    const byMalId = new Map();
    for (const anime of source) {
        if (!anime?.title || !KEEP_TYPES.has(anime.type)) continue;
        const malId = extractMalId(anime);
        if (malId && !byMalId.has(malId)) byMalId.set(malId, anime);
    }
    console.log(`   ${byMalId.size.toLocaleString("en-US")} pass the type + MAL-id filter`);

    const mediaCache = await loadCache(MEDIA_CACHE_PATH);
    const mediaFailures = await enrich({
        label: "AniList media",
        query: MEDIA_QUERY,
        malIds: Array.from(byMalId.keys()),
        cache: mediaCache,
        cachePath: MEDIA_CACHE_PATH,
        compact: compactMedia,
    });
    if (mediaFailures > 0) {
        // Refuse to write a half-enriched catalog: it would silently drop
        // popular titles from search. Re-running resumes from the cache.
        throw new Error(`${mediaFailures} AniList batches failed — run again to resume`);
    }

    const catalog = [];
    let adult = 0;
    let unknown = 0;
    for (const [malId, anime] of byMalId) {
        const meta = mediaCache[malId];
        if (!meta) {
            unknown++;
            continue;
        }
        if (meta.isAdult || meta.genres.includes("Hentai")) {
            adult++;
            continue;
        }
        catalog.push(toCatalogEntry(anime, malId, meta));
    }
    catalog.sort((a, b) => (b.popularity ?? 0) - (a.popularity ?? 0));
    console.log(
        `   kept ${catalog.length.toLocaleString("en-US")} · dropped ${adult} adult · ${unknown} unknown to AniList`
    );

    const characterIds = catalog
        .filter((e) => (e.popularity ?? 0) >= CHARACTER_MIN_POPULARITY)
        .map((e) => e.mal_id);
    const characterCache = await loadCache(CHARACTER_CACHE_PATH);
    const characterFailures = await enrich({
        label: "AniList characters",
        query: CHARACTER_QUERY,
        malIds: characterIds,
        cache: characterCache,
        cachePath: CHARACTER_CACHE_PATH,
        compact: compactCharacters,
    });
    if (characterFailures > 0) {
        throw new Error(`${characterFailures} character batches failed — run again to resume`);
    }

    const characters = {};
    for (const id of characterIds) {
        if (characterCache[id]?.length) characters[id] = characterCache[id];
    }

    const generatedAt = new Date().toISOString();
    await writeJson(CATALOG_PATH, {
        generated_at: generatedAt,
        source: release.url,
        release: release.tag,
        total: catalog.length,
        data: catalog,
    });
    await writeJson(CHARACTERS_PATH, {
        generated_at: generatedAt,
        image_base: CHARACTER_IMAGE_BASE,
        total: Object.keys(characters).length,
        data: characters,
    });
};

main().catch((err) => {
    console.error("✗ Catalog build failed:", err.message ?? err);
    process.exit(1);
});
