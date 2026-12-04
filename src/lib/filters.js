/*
 * Catalog filter vocabulary: type buckets, seasons and genres.
 *
 * These feed the pickers next to the search box. The actual matching and
 * ranking lives in lib/search.js.
 */

const SEASONS = ["WINTER", "SPRING", "SUMMER", "FALL"];
const SEASON_ORDER = new Map(SEASONS.map((s, i) => [s, i]));

/*
 * Type buckets. Users complained that movies (especially series spin-off
 * movies like "Demon Slayer: Mugen Train") crowd the results when they're
 * looking for the original series. Bucketing lets us default the search +
 * swipe deck to "Series" but keep everything else reachable via the picker.
 */
export const TYPE_BUCKETS = {
    series: { label: "Series", types: ["TV", "ONA"] },
    film: { label: "Films", types: ["MOVIE"] },
    all: { label: "Alles", types: ["TV", "ONA", "MOVIE", "OVA", "SPECIAL"] },
};
export const DEFAULT_TYPE_BUCKET = "series";

/**
 * Which anime-season the given Date falls into. Used as the "now" upper
 * bound so we can drop future seasons from the dropdown — nobody picks
 * pictionary for a show that hasn't aired.
 */
const seasonForDate = (date) => {
    const month = date.getMonth(); // 0-indexed
    if (month <= 2) return "WINTER";
    if (month <= 5) return "SPRING";
    if (month <= 8) return "SUMMER";
    return "FALL";
};

const isFuture = (entry, now) => {
    if (entry.year > now.year) return true;
    if (entry.year < now.year) return false;
    return (SEASON_ORDER.get(entry.season) ?? 0) > (SEASON_ORDER.get(now.season) ?? 0);
};

/**
 * Return the list of seasons present in the catalog, newest first.
 *
 * Filters out:
 *   - Entries missing season or year.
 *   - manami's "UNDEFINED" season marker (they use it when the season isn't
 *     known yet — that's the "Undefined 2029" you were seeing).
 *   - Anything strictly in the future. A show announced for Summer 2029 is
 *     not a pictionary candidate today.
 */
export const getAvailableSeasons = (catalog, limit = 8) => {
    const today = new Date();
    const now = { year: today.getFullYear(), season: seasonForDate(today) };

    const seen = new Map();
    for (const entry of catalog.data) {
        if (!entry.year || !entry.season) continue;
        if (!SEASON_ORDER.has(entry.season)) continue; // drops "UNDEFINED"
        if (isFuture(entry, now)) continue;

        const key = `${entry.year}-${entry.season}`;
        if (seen.has(key)) continue;
        seen.set(key, { year: entry.year, season: entry.season });
    }

    const list = Array.from(seen.values());
    list.sort((a, b) => {
        if (b.year !== a.year) return b.year - a.year;
        return (SEASON_ORDER.get(b.season) ?? 0) - (SEASON_ORDER.get(a.season) ?? 0);
    });
    return list.slice(0, limit);
};

/**
 * Every AniList genre in the catalog, most common first. Genres replaced
 * manami's ~1000 free-form tags here: a player picking "Romantiek" wants
 * the genre, not a choice between "romance", "romantic comedy" and
 * "romantic subtext".
 */
export const getAllGenres = (catalog) => {
    const counts = new Map();
    for (const entry of catalog.data) {
        for (const genre of entry.genres ?? []) {
            counts.set(genre, (counts.get(genre) ?? 0) + 1);
        }
    }
    return Array.from(counts.entries())
        .filter(([genre]) => genre !== "Hentai")
        .sort((a, b) => b[1] - a[1])
        .map(([genre]) => genre);
};

const SEASON_LABELS = { WINTER: "Winter", SPRING: "Lente", SUMMER: "Zomer", FALL: "Herfst" };

/** Dutch label for a season tuple, e.g. "Herfst 2026". */
export const formatSeason = ({ season, year }) => `${SEASON_LABELS[season] ?? season} ${year}`;
