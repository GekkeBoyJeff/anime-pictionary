/*
 * Hint building. Hints must be easy to draw, belong to the anime, show one
 * reference (picture or line icon) of exactly what they name, and come with
 * an English search query that names the show.
 */

import { describe, expect, it } from "vitest";
import { buildHints, drawableThings } from "./hints.js";
import { CUSTOM_HINTS, findCustomHint } from "../data/custom-hints.js";
import { DRAWABLE_TAGS } from "../data/drawable-tags.js";
import { HINT_ICONS } from "../components/player/HintIcon.jsx";

const ASCII = /^[\x20-\x7e]+$/;

const haikyuu = {
    mal_id: 990001,
    title: "Haikyuu!!",
    title_english: "HAIKYU!!",
    picture: "https://img/cover.jpg",
    tags: ["volleyball", "school"],
    genres: ["Comedy", "Sports"],
};

const cast = [
    { name: "Shouyou Hinata", image: "https://img/hinata.png" },
    { name: "Tobio Kageyama", image: "https://img/kageyama.png" },
    { name: "Kei Tsukishima", image: "https://img/kei.png" },
];

describe("drawableThings", () => {
    it("maps tags and genres to drawable objects, in rank order, without duplicates", () => {
        const things = drawableThings({ tags: ["band", "rock music"], genres: ["Music"] });
        expect(things.map((t) => t.text)).toEqual(["Een elektrische gitaar", "Muzieknoten"]);
    });

    it("puts specific things before generic ones and skips look-alikes", () => {
        const things = drawableThings({ tags: ["travel", "swordplay", "samurai", "martial arts"] });
        expect(things.map((t) => t.text)).toEqual(["Een zwaard", "Een gebalde vuist", "Een landkaart"]);
    });

    it("ignores tags that have no reliable object", () => {
        expect(drawableThings({ tags: ["philosophy", "super power"], genres: ["Drama"] })).toEqual([]);
    });
});

describe("buildHints — generated", () => {
    it("leads with drawable things and adds one main character", () => {
        const hints = buildHints(haikyuu, cast);
        expect(hints.map((h) => h.text)).toEqual(["Een volleybal", "Een schooltas", "Shouyou Hinata"]);
    });

    it("gives object hints a line icon and an English query with the show", () => {
        const [ball] = buildHints(haikyuu, cast);
        expect(ball.icon).toBe("Volleyball");
        expect(ball.image).toBeNull();
        expect(ball.query).toBe("HAIKYU!! volleyball");
    });

    it("shows only the character's own portrait for a character hint", () => {
        const hinata = buildHints(haikyuu, cast)[2];
        expect(hinata.image).toEqual({ url: "https://img/hinata.png", label: "Shouyou Hinata" });
        expect(hinata.query).toBe("HAIKYU!! Shouyou Hinata");
    });

    it("uses characters when the anime has no drawable tags", () => {
        const plain = { ...haikyuu, tags: [], genres: ["Drama"] };
        expect(buildHints(plain, cast).map((h) => h.text)).toEqual([
            "Shouyou Hinata",
            "Tobio Kageyama",
            "Kei Tsukishima",
        ]);
    });

    it("still returns three distinct hints with no data at all", () => {
        const hints = buildHints({ ...haikyuu, tags: [], genres: [] }, []);
        expect(hints).toHaveLength(3);
        expect(new Set(hints.map((h) => h.text)).size).toBe(3);
        expect(hints[0].image.url).toBe("https://img/cover.jpg");
    });
});

describe("buildHints — curated", () => {
    it("prefers the hand-written hints", () => {
        const violet = { mal_id: 33352, title: "Violet Evergarden", tags: ["writing"], genres: [] };
        expect(buildHints(violet, cast).map((h) => h.text)).toEqual([
            "Een typemachine",
            "Een brief in een envelop",
            "Een groene broche",
        ]);
    });

    it("applies a series' hints to its sequels", () => {
        expect(findCustomHint(40028)?.title).toBe("Attack on Titan");
    });
});

describe("hint data", () => {
    it("registers every icon the data uses", () => {
        const used = [
            ...Object.values(DRAWABLE_TAGS).map((t) => t.icon),
            ...CUSTOM_HINTS.flatMap((s) => s.hints.map((h) => h.icon).filter(Boolean)),
        ];
        expect(used.filter((name) => !HINT_ICONS[name])).toEqual([]);
    });

    it("keeps every drawable-tag term English", () => {
        for (const thing of Object.values(DRAWABLE_TAGS)) expect(thing.term).toMatch(ASCII);
    });

    it.each(CUSTOM_HINTS.map((c) => [c.title, c]))("%s has three complete hints", (_title, curated) => {
        expect(curated.hints).toHaveLength(3);
        for (const hint of curated.hints) {
            expect(hint.text.length).toBeGreaterThan(2);
            // English, specific query: plain ASCII and it names the show.
            expect(hint.query).toMatch(ASCII);
            expect(hint.query.toLowerCase()).toContain(curated.searchName.toLowerCase());
            // Exactly one reference: a portrait or an icon.
            expect(Boolean(hint.image) !== Boolean(hint.icon)).toBe(true);
            if (hint.image) {
                expect(hint.image.file).toMatch(/^[a-z0-9]+-[A-Za-z0-9]+\.(png|jpg)$/);
                expect(hint.image.name.length).toBeGreaterThan(0);
            }
        }
    });

    it("never maps the same MAL id to two curated series", () => {
        const ids = CUSTOM_HINTS.flatMap((c) => [c.mal_id, ...(c.also ?? [])]);
        expect(new Set(ids).size).toBe(ids.length);
    });
});
