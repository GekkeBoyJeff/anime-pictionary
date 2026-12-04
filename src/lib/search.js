/*
 * Catalog search — ranked, typo-tolerant, abbreviation-aware.
 *
 * Why this replaced the old substring filter:
 *   Players at the booth type "aot", "jjk", "dragonball", "narto" or
 *   "totoro". A plain `includes()` over romaji + English titles missed every
 *   one of those, and ranking purely by popularity let "Chainsaw Bunny"
 *   compete with "Chainsaw Man" on equal footing.
 *
 * How it works:
 *   1. An index is built once per catalog object (WeakMap cache): every title
 *      and Latin-script synonym is normalised (lowercase, no accents, no
 *      punctuation) and split into words, plus a space-free "compact" form
 *      and a word-initial acronym ("attack on titan" → "aot").
 *   2. A strict pass scores each entry by how well its best name matches:
 *      exact > starts-with > acronym > every-word-prefix > compact substring.
 *      Synonyms count slightly less than real titles so a stray translation
 *      cannot outrank the actual show.
 *   3. Only when the strict pass finds little do we run the (slower) fuzzy
 *      pass: every query word may be 1–2 edits away from a title word.
 *   4. Final rank = match score + log-scaled popularity, with strict hits
 *      always above typo guesses. Popularity is weighted heavily on purpose:
 *      the show people know should beat an obscure namesake.
 *
 * Next steps if search ever feels slow: move indexing into a Web Worker. At
 * ~20k entries it currently indexes in ~60 ms and searches in <10 ms.
 */

import { DEFAULT_TYPE_BUCKET, TYPE_BUCKETS } from "./filters.js";

// Below this many strict hits we also try typo-tolerant matching.
const FUZZY_TRIGGER = 6;
// When the chosen type bucket is this thin, also show matches of other types.
const EXTRA_TRIGGER = 6;
const EXTRA_LIMIT = 6;

const SYNONYM_WEIGHT = 0.85;
// log10(popularity) spans ~0–6.2, so this adds up to ~31 points. That is
// deliberately more than the 15-point gap between "exact" and "starts with":
// a famous show that starts with the query ("aot" → Attack on Titan Season 2)
// should beat an obscure exact namesake, because that is what players mean.
// Between two well-known shows the better match still wins (Naruto beats
// Naruto Shippuden for "naruto").
const POPULARITY_WEIGHT = 5;

/** Lowercase, strip accents and punctuation, collapse whitespace. */
export const normalizeText = (value) =>
    (value ?? "")
        .normalize("NFKD")
        .replace(/[̀-ͯ]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, " ")
        .trim();

const buildName = (raw, weight) => {
    const norm = normalizeText(raw);
    if (!norm) return null;
    const words = norm.split(" ");
    // Offsets where each word begins inside the compact form, so compact
    // matching can stay on word boundaries ("gunartonline" must not match
    // "narto").
    const wordStarts = [];
    let offset = 0;
    for (const w of words) {
        wordStarts.push(offset);
        offset += w.length;
    }
    return {
        norm,
        words,
        wordStarts,
        compact: words.join(""),
        acronym: words.length > 1 ? words.map((w) => w[0]).join("") : null,
        weight,
    };
};

const indexCache = new WeakMap();

const getIndex = (catalog) => {
    const cached = indexCache.get(catalog);
    if (cached) return cached;

    const index = catalog.data.map((entry) => {
        const names = [
            buildName(entry.title_english, 1),
            buildName(entry.title, 1),
            ...(entry.synonyms ?? []).map((s) => buildName(s, SYNONYM_WEIGHT)),
        ].filter(Boolean);
        return { entry, names };
    });

    // Distinct words across all names — the fuzzy pass scans this instead
    // of every entry. Stored as a property so it shares the WeakMap lifetime.
    const vocabulary = new Set();
    for (const item of index) {
        for (const name of item.names) for (const w of name.words) vocabulary.add(w);
    }
    index.vocabulary = Array.from(vocabulary);

    indexCache.set(catalog, index);
    return index;
};

/** Allowed edit distance for a query word, scaled by its length. */
const maxEditsFor = (word) => (word.length <= 3 ? 0 : word.length === 4 ? 1 : 2);

/**
 * Levenshtein distance with an early exit once `limit` is exceeded — we only
 * ever care whether two short words are "close enough".
 */
const boundedDistance = (a, b, limit) => {
    if (Math.abs(a.length - b.length) > limit) return limit + 1;
    let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
        const curr = [i];
        let rowMin = i;
        for (let j = 1; j <= b.length; j++) {
            const cost = a[i - 1] === b[j - 1] ? 0 : 1;
            curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
            if (curr[j] < rowMin) rowMin = curr[j];
        }
        if (rowMin > limit) return limit + 1;
        prev = curr;
    }
    return prev[b.length];
};

const strictScore = (name, query) => {
    if (name.norm === query.norm) return 100;
    if (name.compact === query.compact) return 95;
    if (name.norm.startsWith(query.norm)) return 85;

    const everyWordPrefix = query.words.every((qw) =>
        name.words.some((w) => w.startsWith(qw))
    );
    if (everyWordPrefix) return 70;

    // Acronyms are a guess ("mha" could be many shows), so they rank below
    // real word matches and below explicit synonyms like "MHA".
    if (query.compact.length >= 2 && name.acronym === query.compact) return 65;
    if (
        query.compact.length >= 3 &&
        name.wordStarts.some((start) => name.compact.startsWith(query.compact, start))
    ) {
        return 55;
    }
    return 0;
};

/**
 * For each query word, find every vocabulary word within its edit budget.
 * Scanning the ~50k distinct title words once per query word is far cheaper
 * than running Levenshtein against every word of every entry.
 *
 * Whole words may be `limit` edits away; prefixes ("narut" → "naruto") only
 * one edit, because loose prefix matching let "ghibli" hit "chillin".
 */
const fuzzyWordMaps = (vocabulary, queryWords) =>
    queryWords.map((qw) => {
        const limit = maxEditsFor(qw);
        const hits = new Map();
        if (limit === 0) return hits;
        for (const w of vocabulary) {
            if (w.length < qw.length - 1) continue;
            let d = boundedDistance(qw, w, limit);
            if (d > limit && w.length > qw.length) {
                const p = boundedDistance(qw, w.slice(0, qw.length), 1);
                if (p <= 1) d = p;
            }
            if (d <= limit) hits.set(w, d);
        }
        return hits;
    });

const fuzzyScore = (name, query) => {
    let totalEdits = 0;
    for (let i = 0; i < query.words.length; i++) {
        const qw = query.words[i];
        const hits = query.fuzzyMaps[i];
        let best = Infinity;
        for (const w of name.words) {
            if (w === qw || w.startsWith(qw)) {
                best = 0;
                break;
            }
            const d = hits.get(w);
            if (d !== undefined && d < best) best = d;
        }
        if (best === Infinity) return 0;
        totalEdits += best;
    }
    if (totalEdits === 0 || totalEdits > query.maxTotalEdits) return 0;
    return Math.max(10, 40 - totalEdits * 8);
};

const bestNameScore = (item, query, scorer) => {
    let best = 0;
    for (const name of item.names) {
        const score = scorer(name, query) * name.weight;
        if (score > best) best = score;
    }
    return best;
};

const popularityBoost = (entry) => Math.log10((entry.popularity ?? 0) + 1) * POPULARITY_WEIGHT;

const matchesFilters = (entry, { allowedTypes, season, genreSet }) => {
    if (allowedTypes && !allowedTypes.has(entry.type)) return false;
    if (season && (entry.year !== season.year || entry.season !== season.season)) return false;
    if (genreSet) {
        const genres = entry.genres ?? [];
        for (const g of genreSet) if (!genres.includes(g)) return false;
    }
    return true;
};

/**
 * Score every entry that passes the non-type filters. Strict hits always
 * rank above fuzzy hits (tier), popularity only orders within a tier — so a
 * famous show one typo away never pushes out the exact title someone typed.
 */
const rankText = (index, query, filters) => {
    const scored = [];
    const seen = new Set();

    for (const item of index) {
        if (!matchesFilters(item.entry, filters)) continue;
        const score = bestNameScore(item, query, strictScore);
        if (score > 0) {
            scored.push({ entry: item.entry, tier: 0, rank: score + popularityBoost(item.entry) });
            seen.add(item.entry.mal_id);
        }
    }

    // Typo tolerance only kicks in when the strict pass found (almost)
    // nothing in *any* type. If it did find something, a fuzzy hit must be
    // a single edit away AND more popular than every exact hit — that is
    // what a misspelled famous title looks like ("narto" → Naruto), while
    // "totoro" no longer drags in obscure "…Tokoro…" OVAs next to the film
    // and "ghibli" no longer finds "Chibi Vampire".
    if (scored.length < FUZZY_TRIGGER) {
        const strictPopularity = Math.max(0, ...scored.map((s) => s.entry.popularity ?? 0));
        const fuzzyQuery = {
            ...query,
            fuzzyMaps: fuzzyWordMaps(index.vocabulary, query.words),
            maxTotalEdits: scored.length > 0 ? 1 : Infinity,
        };
        for (const item of index) {
            if (seen.has(item.entry.mal_id)) continue;
            if (!matchesFilters(item.entry, filters)) continue;
            if (scored.length > 0 && (item.entry.popularity ?? 0) <= strictPopularity) continue;
            const score = bestNameScore(item, fuzzyQuery, fuzzyScore);
            if (score > 0) {
                scored.push({ entry: item.entry, tier: 1, rank: score + popularityBoost(item.entry) });
            }
        }
    }

    scored.sort((a, b) => a.tier - b.tier || b.rank - a.rank);
    return scored;
};

const rankByPopularity = (index, filters) =>
    index
        .filter((item) => matchesFilters(item.entry, filters))
        .map((item) => item.entry)
        .sort((a, b) => (b.popularity ?? 0) - (a.popularity ?? 0));

/**
 * Search the catalog.
 *
 * @param {{ data: object[] }} catalog
 * @param {object} [opts]
 * @param {string} [opts.text]         Free text; abbreviations and typos are fine.
 * @param {{year:number, season:string}|null} [opts.season]
 * @param {string[]} [opts.genres]     AniList genre names; entry must have ALL.
 * @param {"series"|"film"|"all"} [opts.typeBucket]
 * @param {number} [opts.limit]
 * @returns {{ results: object[], extra: object[] }}
 *   `extra` holds matches from *other* type buckets, filled only when a text
 *   search in a narrow bucket comes back thin (e.g. "totoro" under Series).
 */
export const searchCatalog = (catalog, opts = {}) => {
    const { text = "", season = null, genres = [], typeBucket = DEFAULT_TYPE_BUCKET, limit = 36 } = opts;

    const norm = normalizeText(text);
    const hasText = norm.length > 0;
    if (!hasText && !season && genres.length === 0) return { results: [], extra: [] };

    const index = getIndex(catalog);
    const bucket = TYPE_BUCKETS[typeBucket] ?? TYPE_BUCKETS[DEFAULT_TYPE_BUCKET];
    const filters = {
        allowedTypes: new Set(bucket.types),
        season,
        genreSet: genres.length ? new Set(genres) : null,
    };

    if (!hasText) return { results: rankByPopularity(index, filters).slice(0, limit), extra: [] };

    const query = { norm, words: norm.split(" "), compact: norm.replace(/ /g, "") };

    // Rank once across every type, then split: the chosen bucket becomes the
    // results, other types become `extra` when the bucket is thin.
    const ranked = rankText(index, query, { ...filters, allowedTypes: null });
    const inBucket = ranked.filter((r) => filters.allowedTypes.has(r.entry.type));
    const otherTypes = ranked.filter((r) => !filters.allowedTypes.has(r.entry.type));

    // If the bucket only has typo-guesses while another type has the exact
    // title ("totoro" under Series), the guesses are noise — show none and
    // let `extra` point at the real thing.
    const strictHere = inBucket.some((r) => r.tier === 0);
    const strictElsewhere = otherTypes.some((r) => r.tier === 0);
    const usable = strictHere || !strictElsewhere ? inBucket : [];
    const results = usable.slice(0, limit).map((r) => r.entry);

    const extra =
        results.length < EXTRA_TRIGGER && typeBucket !== "all"
            ? otherTypes.slice(0, EXTRA_LIMIT).map((r) => r.entry)
            : [];

    return { results, extra };
};
