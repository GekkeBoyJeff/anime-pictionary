/*
 * Genre labels. The catalog stores AniList's English genre names (a fixed
 * list of ~18), the UI shows them in Dutch. Unknown genres fall through
 * unchanged so a new AniList genre never renders as blank.
 */

const GENRE_LABELS = {
    Action: "Actie",
    Adventure: "Avontuur",
    Comedy: "Komedie",
    Drama: "Drama",
    Ecchi: "Ecchi",
    Fantasy: "Fantasy",
    Horror: "Horror",
    "Mahou Shoujo": "Magical girl",
    Mecha: "Mecha",
    Music: "Muziek",
    Mystery: "Mysterie",
    Psychological: "Psychologisch",
    Romance: "Romantiek",
    "Sci-Fi": "Sci-fi",
    "Slice of Life": "Slice of life",
    Sports: "Sport",
    Supernatural: "Bovennatuurlijk",
    Thriller: "Thriller",
};

export const genreLabel = (genre) => GENRE_LABELS[genre] ?? genre;

/** First `count` genres of an entry, already translated. */
export const entryGenreLabels = (entry, count = 3) =>
    (entry?.genres ?? []).slice(0, count).map(genreLabel);
