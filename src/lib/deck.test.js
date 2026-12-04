/*
 * Swipe-deck pool and ordering. The deck is the "just give me something"
 * path, so it must only ever show shows a convention crowd recognises.
 */

import { describe, expect, it } from "vitest";
import {
    DECK_MIN_POPULARITY,
    advanceDeck,
    buildDeckPool,
    createDeckOrder,
    ensureLookahead,
    isDeckWorthy,
    rewindDeck,
} from "./deck.js";

const NOW = new Date("2026-12-04T12:00:00Z");

const show = (overrides = {}) => ({
    mal_id: 1,
    title: "Show",
    type: "TV",
    year: 2020,
    status: "FINISHED",
    picture: "https://img/1.jpg",
    genres: ["Action"],
    popularity: DECK_MIN_POPULARITY * 3,
    prequel: null,
    ...overrides,
});

describe("isDeckWorthy", () => {
    it("accepts a popular, aired TV show", () => {
        expect(isDeckWorthy(show(), NOW)).toBe(true);
    });

    it("rejects obscure titles", () => {
        expect(isDeckWorthy(show({ popularity: 120 }), NOW)).toBe(false);
        expect(isDeckWorthy(show({ popularity: null }), NOW)).toBe(false);
    });

    it("rejects specials, OVAs and anything without cover art", () => {
        expect(isDeckWorthy(show({ type: "SPECIAL" }), NOW)).toBe(false);
        expect(isDeckWorthy(show({ type: "OVA" }), NOW)).toBe(false);
        expect(isDeckWorthy(show({ picture: null }), NOW)).toBe(false);
    });

    it("rejects ecchi so nothing awkward lands on the stage screen", () => {
        expect(isDeckWorthy(show({ genres: ["Comedy", "Ecchi"] }), NOW)).toBe(false);
    });

    it("rejects a sequel that is less popular than its prequel", () => {
        const season2 = show({ popularity: 500000, prequel: { mal_id: 9, popularity: 900000 } });
        expect(isDeckWorthy(season2, NOW)).toBe(false);
    });

    it("keeps a sequel that outgrew its prequel", () => {
        const dbz = show({ popularity: 500000, prequel: { mal_id: 223, popularity: 400000 } });
        expect(isDeckWorthy(dbz, NOW)).toBe(true);
    });

    it("rejects shows that have not aired yet", () => {
        expect(isDeckWorthy(show({ status: "UPCOMING" }), NOW)).toBe(false);
        expect(isDeckWorthy(show({ year: 2027 }), NOW)).toBe(false);
    });
});

describe("buildDeckPool", () => {
    it("filters the catalog down to deck-worthy entries", () => {
        const big = {
            data: [
                ...Array.from({ length: 45 }, (_, i) => show({ mal_id: 100 + i })),
                show({ mal_id: 2, popularity: 10 }),
            ],
        };
        const ids = buildDeckPool(big, NOW).map((e) => e.mal_id);
        expect(ids).toHaveLength(45);
        expect(ids).not.toContain(2);
    });

    it("falls back to the most popular entries when the catalog lacks AniList data", () => {
        const bare = {
            data: [
                show({ mal_id: 1, popularity: null }),
                show({ mal_id: 2, popularity: null, type: "SPECIAL" }),
            ],
        };
        expect(buildDeckPool(bare, NOW).map((e) => e.mal_id)).toEqual([1]);
    });
});

describe("createDeckOrder", () => {
    const pool = Array.from({ length: 50 }, (_, i) => show({ mal_id: i + 1, popularity: (i + 1) * 10000 }));

    it("contains every pool entry exactly once", () => {
        const order = createDeckOrder(pool);
        expect(order).toHaveLength(50);
        expect(new Set(order).size).toBe(50);
    });

    it("tends to put popular shows first", () => {
        let topHalfFirst = 0;
        for (let run = 0; run < 200; run++) {
            const first = createDeckOrder(pool)[0];
            if (first > 25) topHalfFirst++;
        }
        // Popularity-weighted: clearly biased towards popular, but not a fixed order.
        expect(topHalfFirst).toBeGreaterThan(120);
        expect(topHalfFirst).toBeLessThan(200);
    });

    it("can avoid ids that were just shown", () => {
        const order = createDeckOrder(pool, { avoidFirst: [50, 49, 48] });
        expect(order.slice(0, 3)).not.toContain(50);
        expect(order.slice(0, 3)).not.toContain(49);
        expect(order.slice(0, 3)).not.toContain(48);
    });
});

describe("advanceDeck / rewindDeck", () => {
    const pool = Array.from({ length: 5 }, (_, i) => show({ mal_id: i + 1 }));

    it("moves forward and back through history", () => {
        const start = { order: [1, 2, 3, 4, 5], position: 0 };
        const next = advanceDeck(start, pool);
        expect(next.position).toBe(1);
        expect(rewindDeck(next).position).toBe(0);
        expect(rewindDeck(start)).toBe(start);
    });

    it("tops up a restored deck that is about to run out", () => {
        const nearlyDone = { order: [1, 2, 3, 4, 5], position: 4 };
        const topped = ensureLookahead(nearlyDone, pool);
        expect(topped.position).toBe(4);
        expect(topped.order.length).toBeGreaterThanOrEqual(7);
    });

    it("tops up the order before it runs out so there is always a next card", () => {
        let state = { order: [1, 2, 3, 4, 5], position: 0 };
        for (let i = 0; i < 12; i++) state = advanceDeck(state, pool);
        expect(state.order.length).toBeGreaterThan(state.position + 2);
    });
});
