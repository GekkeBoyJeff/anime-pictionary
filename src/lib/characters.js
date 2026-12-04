/*
 * Character data loader — public/anime-characters.json.
 *
 * Built by scripts/build-catalog.mjs: the top characters (AniList role +
 * relevance order) of every anime with at least ~1000 AniList users, as
 * `{ [malId]: [[name, imageFile], ...] }`. The image base URL is stored once
 * in the file to keep it small.
 *
 * It is a separate file from the catalog because the home screen does not
 * need it: Keuzescherm prefetches it while the player browses, so by the time
 * "Teken dit!" is tapped it is already in memory.
 */

/** @typedef {{ name: string, image: string }} Character */

let cachedPromise = null;

const charactersUrl = () => `${import.meta.env.BASE_URL}anime-characters.json`;

/** Load (once) the character file. Rejects on network/HTTP failure. */
export const loadCharacters = () => {
    if (cachedPromise) return cachedPromise;

    cachedPromise = fetch(charactersUrl())
        .then((res) => {
            if (!res.ok) throw new Error(`Characters HTTP ${res.status}`);
            return res.json();
        })
        .catch((err) => {
            // Allow a retry on the next call instead of caching the failure.
            cachedPromise = null;
            throw err;
        });

    return cachedPromise;
};

/** Warm the cache without blocking anything; failures are retried later. */
export const prefetchCharacters = () => {
    const start = () => loadCharacters().catch(() => {});
    if (typeof window.requestIdleCallback === "function") {
        window.requestIdleCallback(start, { timeout: 3000 });
    } else {
        window.setTimeout(start, 1500);
    }
};

/**
 * Characters for one anime, in relevance order.
 *
 * @param {{ image_base: string, data: Record<string, [string, string][]> } | null} file
 * @param {number} malId
 * @returns {Character[]}
 */
export const charactersFor = (file, malId) =>
    (file?.data?.[malId] ?? []).map(([name, imageFile]) => ({
        name,
        image: `${file.image_base}${imageFile}`,
    }));
