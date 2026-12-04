/*
 * Search behaviour tests. Every case here is a query a player actually typed
 * (or would type) at the booth and that the old substring search got wrong.
 */

import { describe, expect, it } from "vitest";
import { normalizeText, searchCatalog } from "./search.js";

const entry = (overrides) => ({
    mal_id: overrides.mal_id,
    title: overrides.title,
    title_english: overrides.title_english ?? null,
    synonyms: overrides.synonyms ?? [],
    type: overrides.type ?? "TV",
    year: overrides.year ?? 2015,
    season: overrides.season ?? "SPRING",
    genres: overrides.genres ?? [],
    popularity: overrides.popularity ?? 1000,
});

const catalog = {
    data: [
        entry({ mal_id: 16498, title: "Shingeki no Kyojin", title_english: "Attack on Titan", synonyms: ["AoT", "SnK"], popularity: 976000, genres: ["Action", "Drama"] }),
        entry({ mal_id: 25777, title: "Shingeki no Kyojin Season 2", title_english: "Attack on Titan Season 2", synonyms: ["AoT 2"], popularity: 685000 }),
        entry({ mal_id: 40748, title: "Jujutsu Kaisen", title_english: "JUJUTSU KAISEN", synonyms: ["JJK", "Sorcery Fight"], popularity: 889000 }),
        entry({ mal_id: 5114, title: "Hagane no Renkinjutsushi: Fullmetal Alchemist", title_english: "Fullmetal Alchemist: Brotherhood", synonyms: ["FMA", "FMAB"], popularity: 700000 }),
        entry({ mal_id: 20, title: "Naruto", title_english: "Naruto", popularity: 600000 }),
        entry({ mal_id: 1735, title: "Naruto: Shippuuden", title_english: "Naruto Shippuden", popularity: 550000 }),
        entry({ mal_id: 813, title: "Dragon Ball Z", title_english: "Dragon Ball Z", synonyms: ["DBZ"], popularity: 400000 }),
        entry({ mal_id: 21, title: "One Piece", title_english: "ONE PIECE", synonyms: ["OP"], popularity: 680000 }),
        entry({ mal_id: 44511, title: "Chainsaw Man", title_english: "Chainsaw Man", synonyms: ["CSM"], popularity: 500000 }),
        entry({ mal_id: 99001, title: "Chainsaw Bunny", popularity: 300 }),
        entry({ mal_id: 523, title: "Tonari no Totoro", title_english: "My Neighbor Totoro", type: "MOVIE", popularity: 350000, genres: ["Fantasy"] }),
        entry({ mal_id: 31240, title: "Re:Zero kara Hajimeru Isekai Seikatsu", title_english: "Re:ZERO -Starting Life in Another World-", popularity: 450000 }),
        entry({ mal_id: 25, title: "Pokemon", title_english: "Pokémon", popularity: 300000 }),
        entry({ mal_id: 99002, title: "Mahou Shoujo Special", type: "SPECIAL", popularity: 50 }),
    ],
};

const titles = (results) => results.map((e) => e.mal_id);

describe("normalizeText", () => {
    it("strips accents, punctuation and case", () => {
        expect(normalizeText("Pokémon")).toBe("pokemon");
        expect(normalizeText("Re:ZERO -Starting Life-")).toBe("re zero starting life");
        expect(normalizeText("  Frieren:  Beyond Journey’s End ")).toBe("frieren beyond journey s end");
    });
});

describe("searchCatalog — text", () => {
    it("finds a series by its common abbreviation", () => {
        expect(titles(searchCatalog(catalog, { text: "aot" }).results)[0]).toBe(16498);
        expect(titles(searchCatalog(catalog, { text: "jjk" }).results)[0]).toBe(40748);
        expect(titles(searchCatalog(catalog, { text: "FMA" }).results)[0]).toBe(5114);
    });

    it("ignores spaces and punctuation differences", () => {
        expect(titles(searchCatalog(catalog, { text: "dragonball" }).results)[0]).toBe(813);
        expect(titles(searchCatalog(catalog, { text: "rezero" }).results)[0]).toBe(31240);
        expect(titles(searchCatalog(catalog, { text: "re zero" }).results)[0]).toBe(31240);
        expect(titles(searchCatalog(catalog, { text: "pokemon" }).results)[0]).toBe(25);
    });

    it("tolerates small typos", () => {
        expect(titles(searchCatalog(catalog, { text: "narto" }).results)[0]).toBe(20);
        expect(titles(searchCatalog(catalog, { text: "one peace" }).results)[0]).toBe(21);
        expect(titles(searchCatalog(catalog, { text: "atack on titan" }).results)[0]).toBe(16498);
    });

    it("ranks the exact title above sequels and the famous show above obscure matches", () => {
        const naruto = titles(searchCatalog(catalog, { text: "naruto" }).results);
        expect(naruto.slice(0, 2)).toEqual([20, 1735]);

        const chainsaw = titles(searchCatalog(catalog, { text: "chainsaw" }).results);
        expect(chainsaw[0]).toBe(44511);

        const titan = titles(searchCatalog(catalog, { text: "attack on titan" }).results);
        expect(titan[0]).toBe(16498);
    });

    it("does not return unrelated titles for a precise query", () => {
        const results = titles(searchCatalog(catalog, { text: "jujutsu" }).results);
        expect(results).toEqual([40748]);
    });

    it("surfaces films as extra matches when the series bucket has nothing", () => {
        const { results, extra } = searchCatalog(catalog, { text: "totoro", typeBucket: "series" });
        expect(results).toEqual([]);
        expect(titles(extra)).toEqual([523]);
    });

    it("finds films directly when the film bucket is chosen", () => {
        const { results } = searchCatalog(catalog, { text: "totoro", typeBucket: "film" });
        expect(titles(results)).toEqual([523]);
    });
});

describe("searchCatalog — filters without text", () => {
    it("filters on genre and ranks by popularity", () => {
        const { results } = searchCatalog(catalog, { genres: ["Action"], typeBucket: "all" });
        expect(titles(results)).toEqual([16498]);
    });

    it("respects the limit", () => {
        const { results } = searchCatalog(catalog, { text: "a", typeBucket: "all", limit: 3 });
        expect(results.length).toBeLessThanOrEqual(3);
    });

    it("returns nothing when no filter is active", () => {
        expect(searchCatalog(catalog, {}).results).toEqual([]);
    });
});

describe("searchCatalog — false positives", () => {
    const noisy = {
        data: [
            ...catalog.data,
            entry({ mal_id: 99010, title: "Sword Art Online II", synonyms: ["Gun Art Online"], popularity: 500000 }),
            entry({ mal_id: 99011, title: "Dororo", popularity: 200000 }),
            entry({ mal_id: 99012, title: "Iku Tokoro", popularity: 90000 }),
            entry({ mal_id: 99013, title: "Narto Kun", popularity: 400 }),
            entry({ mal_id: 99014, title: "Kennel Tokoro Special", type: "SPECIAL", popularity: 900 }),
        ],
    };

    it("keeps compact matching on word boundaries", () => {
        expect(titles(searchCatalog(noisy, { text: "narto" }).results)).not.toContain(99010);
    });

    it("does not add two-edit fuzzy noise when an exact match exists in another type", () => {
        const { results, extra } = searchCatalog(noisy, { text: "totoro" });
        expect(titles(results)).toEqual([]);
        expect(titles(extra)).toEqual([523]);
    });

    it("still offers a famous misspelled title next to an obscure exact match", () => {
        const ids = titles(searchCatalog(noisy, { text: "narto" }).results);
        expect(ids[0]).toBe(99013);
        expect(ids).toContain(20);
    });

    it("drops obscure typo-guesses once an exact match exists", () => {
        const { extra } = searchCatalog(noisy, { text: "totoro" });
        expect(titles(extra)).not.toContain(99014);
    });
});
