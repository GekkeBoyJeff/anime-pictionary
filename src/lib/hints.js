/*
 * Hints — the three things a player draws, built from static data only.
 *
 * Goal: things that are *easy to draw* and *belong to this anime*, so a
 * player who barely knows the show can still put something recognisable on
 * paper in 60 seconds.
 *
 * Sources, in order:
 *   1. Curated hints (src/data/custom-hints.js) for the most-picked series:
 *      signature objects like Violet Evergarden's typewriter.
 *   2. Drawable things from the anime's own AniList tags
 *      (src/data/drawable-tags.js): Haikyuu!! → a volleyball, Bocchi the
 *      Rock! → a guitar. Shown as a simple line icon: "draw it like this".
 *   3. At most one main character (with portrait) — the classic pictionary
 *      clue, but three faces in a row did not help anyone.
 *   4. More things / characters, then cover-based prompts, only to fill up.
 *
 * Every hint has an English search query that names the show ("Haikyuu
 * volleyball"), so the reference search shows that anime's version.
 *
 * Pure and synchronous: the inspiration screen and the drawing screen call
 * it independently and always get identical hints.
 */

import { displayTitle } from "./catalog.js";
import { findCustomHint } from "../data/custom-hints.js";
import { drawableForTag } from "../data/drawable-tags.js";

/** Base URL for AniList character portraits used by curated hints. */
export const CHARACTER_IMAGE_BASE = "https://s4.anilist.co/file/anilistcdn/character/large/";

const HINT_COUNT = 3;
const MAX_THINGS_FIRST = 2;

/**
 * @typedef {object} Hint
 * @property {string} text                                       What to draw.
 * @property {string} query                                      English image search.
 * @property {{ url: string, label: string|null } | null} image  Exact picture, or
 * @property {string | null} icon                                a line-drawing icon.
 */

const fromCurated = (series) =>
    series.hints.map((hint) => ({
        text: hint.text,
        query: hint.query,
        image: hint.image
            ? { url: `${CHARACTER_IMAGE_BASE}${hint.image.file}`, label: hint.image.name }
            : null,
        icon: hint.icon ?? null,
    }));

/**
 * Drawable things from the entry's tags (rank order) and genres. Specific
 * things come before generic ones, and two things with the same icon (a
 * katana and a sword) count once — three swords make a dull round.
 */
export const drawableThings = (entry) => {
    const keys = [...(entry.tags ?? []), ...(entry.genres ?? [])];
    const candidates = keys.map(drawableForTag).filter(Boolean);
    const ordered = [...candidates.filter((t) => !t.generic), ...candidates.filter((t) => t.generic)];

    const things = [];
    for (const thing of ordered) {
        if (!things.some((t) => t.text === thing.text || t.icon === thing.icon)) things.push(thing);
    }
    return things;
};

const thingHint = (title) => (thing) => ({
    text: thing.text,
    query: `${title} ${thing.term}`,
    image: null,
    icon: thing.icon,
});

const characterHint = (title) => (character) => ({
    text: character.name,
    query: `${title} ${character.name}`,
    image: { url: character.image, label: character.name },
    icon: null,
});

/**
 * Generic but still accurate prompts for titles with nothing else to go on:
 * whatever the cover shows is, by definition, part of the anime.
 */
const coverHints = (title, cover) => {
    const image = cover ? { url: cover, label: "Cover" } : null;
    return [
        { text: "Iets wat op de cover staat", query: `${title} anime key visual`, image, icon: null },
        { text: "Het logo van de anime", query: `${title} anime logo`, image, icon: null },
        { text: "Het hoofdpersonage", query: `${title} anime main character`, image, icon: null },
    ];
};

/**
 * @param {{ mal_id: number, title: string, title_english?: string|null,
 *           picture?: string|null, tags?: string[], genres?: string[] }} entry
 * @param {{ name: string, image: string }[]} characters  Relevance order.
 * @returns {Hint[]}  Always three hints.
 */
export const buildHints = (entry, characters = []) => {
    const curated = findCustomHint(entry.mal_id);
    if (curated) return fromCurated(curated);

    const title = displayTitle(entry);
    const things = drawableThings(entry).map(thingHint(title));
    const people = characters.map(characterHint(title));

    const ordered = [
        ...things.slice(0, MAX_THINGS_FIRST),
        ...people.slice(0, 1),
        ...things.slice(MAX_THINGS_FIRST),
        ...people.slice(1),
        ...coverHints(title, entry.picture ?? null),
    ];

    const seen = new Set();
    return ordered.filter((hint) => !seen.has(hint.text) && seen.add(hint.text)).slice(0, HINT_COUNT);
};
