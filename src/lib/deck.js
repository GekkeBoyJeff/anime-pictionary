/*
 * Swipe-deck pool + ordering.
 *
 * Why this exists: the deck used to pick uniformly from all ~30k catalog
 * entries. In practice that meant Chinese kids' ONAs, 2-minute commercials
 * and — worst of all on a stage screen — hentai OVAs. A drawer who gets a
 * title nobody in the audience knows cannot win the round.
 *
 * The pool is now "shows a convention crowd recognises":
 *   - TV, ONA or film (no specials/OVAs/recaps),
 *   - at least DECK_MIN_POPULARITY AniList users,
 *   - not Ecchi/Hentai,
 *   - not a sequel that is less popular than the show it continues
 *     ("Attack on Titan Season 2" is the same drawing as season 1),
 *   - already aired, with cover art.
 *
 * Ordering is a weighted shuffle without replacement (Efraimidis–Spirakis,
 * weight = popularity): famous shows tend to come up early, but every round
 * still feels different and nothing repeats until the pool is used up.
 *
 * Tuning (measured on the 2026-12 catalog, 300 simulated decks): 60k users
 * gives a pool of ~800 shows; with linear weighting ~8 of the first 20 cards
 * are 300k+ classics and the median card has ~240k users. √-weighting with a
 * 30k floor gave only ~4 classics and a 114k median — too many "who?" cards.
 * The pool size is logged in dev builds.
 */

export const DECK_MIN_POPULARITY = 60000;

const DECK_TYPES = new Set(["TV", "ONA", "MOVIE"]);
const EXCLUDED_GENRES = new Set(["Ecchi", "Hentai"]);

// Keep this many upcoming cards in the order so the deck can render the
// current card, the peek card and a preloading card behind it.
const LOOKAHEAD = 3;
// When the order is topped up, keep this many recent ids out of the start.
const RECENT_WINDOW = 12;

const isOvershadowedSequel = (entry) =>
    Boolean(entry.prequel) && (entry.prequel.popularity ?? 0) >= (entry.popularity ?? 0);

const hasAired = (entry, now) =>
    entry.status !== "UPCOMING" && Boolean(entry.year) && entry.year <= now.getFullYear();

/** True when an entry is recognisable and safe enough for the random deck. */
export const isDeckWorthy = (entry, now = new Date()) =>
    DECK_TYPES.has(entry.type) &&
    (entry.popularity ?? 0) >= DECK_MIN_POPULARITY &&
    Boolean(entry.picture) &&
    !(entry.genres ?? []).some((g) => EXCLUDED_GENRES.has(g)) &&
    !isOvershadowedSequel(entry) &&
    hasAired(entry, now);

// If the strict pool is this small the catalog is probably missing AniList
// data (an old or half-built JSON). Fall back to the most popular entries
// rather than showing an empty deck on stage.
const MIN_POOL = 40;
const FALLBACK_POOL = 300;

export const buildDeckPool = (catalog, now = new Date()) => {
    const strict = catalog.data.filter((entry) => isDeckWorthy(entry, now));
    if (strict.length >= MIN_POOL) return strict;

    return catalog.data
        .filter(
            (entry) =>
                DECK_TYPES.has(entry.type) &&
                Boolean(entry.picture) &&
                !(entry.genres ?? []).some((g) => EXCLUDED_GENRES.has(g))
        )
        .sort((a, b) => (b.popularity ?? 0) - (a.popularity ?? 0))
        .slice(0, FALLBACK_POOL);
};

/**
 * Weighted random order of MAL ids. Each entry gets key = u^(1/w); sorting
 * keys descending yields a weighted sample without replacement.
 *
 * @param {object[]} pool
 * @param {{ avoidFirst?: number[], random?: () => number }} [opts]
 *   `avoidFirst` ids are pushed to the back, so a freshly topped-up order
 *   never opens with a show the player saw a minute ago.
 */
export const createDeckOrder = (pool, { avoidFirst = [], random = Math.random } = {}) => {
    const avoid = new Set(avoidFirst);
    const keyed = pool.map((entry) => {
        const weight = Math.max(entry.popularity ?? 0, 1);
        return { id: entry.mal_id, key: Math.pow(random(), 1 / weight) };
    });
    keyed.sort((a, b) => b.key - a.key);

    const ids = keyed.map((k) => k.id);
    return [...ids.filter((id) => !avoid.has(id)), ...ids.filter((id) => avoid.has(id))];
};

/**
 * Make sure there are LOOKAHEAD cards from `position` on, appending a fresh
 * shuffled round when the current one is nearly used up.
 */
export const ensureLookahead = (state, pool, random = Math.random) => {
    if (state.position + LOOKAHEAD <= state.order.length || pool.length === 0) return state;
    const recent = state.order.slice(-RECENT_WINDOW);
    const topUp = createDeckOrder(pool, { avoidFirst: recent, random });
    return { ...state, order: [...state.order, ...topUp] };
};

/** Move to the next card, topping up the order when needed. */
export const advanceDeck = (state, pool, random = Math.random) =>
    ensureLookahead({ ...state, position: state.position + 1 }, pool, random);

/** Step back one card. Returns the same object when there is no history. */
export const rewindDeck = (state) =>
    state.position > 0 ? { ...state, position: state.position - 1 } : state;

/** Fresh deck state for a pool. */
export const createDeckState = (pool, random = Math.random) => ({
    order: createDeckOrder(pool, { random }),
    position: 0,
});
