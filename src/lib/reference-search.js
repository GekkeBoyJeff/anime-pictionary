/*
 * reference-search — the "Meer referenties" link under each hint.
 *
 * Queries are always English and specific ("One Piece Luffy straw hat",
 * "Gachiakuta Rudo"): Dutch hint text gave Google nothing useful, and a bare
 * object name without the show returned stock photos.
 */

/** Google Images URL for an (English) reference query. */
export const googleImagesUrl = (query) =>
    `https://www.google.com/search?tbm=isch&q=${encodeURIComponent(query)}`;
