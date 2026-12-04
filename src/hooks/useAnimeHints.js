/*
 * useAnimeHints — catalog entry + its three hints for one MAL id.
 *
 * Shared by the inspiration screen and the drawing screen. Both read the same
 * static files (catalog + characters) and run the same pure buildHints, so
 * the drawer always sees identical hints on both screens — no state has to
 * be handed from one page to the other.
 *
 * If the character file cannot be loaded (offline mid-event), hints fall back
 * to the cover-based prompts instead of blocking the round.
 */

import { useEffect, useMemo, useState } from "react";
import { useCatalog } from "./useCatalog.js";
import { charactersFor, loadCharacters } from "../lib/characters.js";
import { displayTitle, findInCatalog } from "../lib/catalog.js";
import { buildHints } from "../lib/hints.js";

const useCharacterFile = () => {
    const [state, setState] = useState({ status: "loading", data: null });

    useEffect(() => {
        let cancelled = false;
        loadCharacters()
            .then((data) => !cancelled && setState({ status: "ready", data }))
            .catch(() => !cancelled && setState({ status: "error", data: null }));
        return () => {
            cancelled = true;
        };
    }, []);

    return state;
};

/**
 * @returns {{ status: "loading"|"missing"|"error"|"ready", entry?: object,
 *             title?: string, hints?: import("../lib/hints.js").Hint[], error?: Error }}
 */
export const useAnimeHints = (malId) => {
    const catalog = useCatalog();
    const characters = useCharacterFile();

    return useMemo(() => {
        if (catalog.status === "error") return { status: "error", error: catalog.error };
        if (catalog.status === "loading" || characters.status === "loading") {
            return { status: "loading" };
        }

        const entry = Number.isFinite(malId) ? findInCatalog(catalog.data, malId) : null;
        if (!entry) return { status: "missing" };

        const cast = charactersFor(characters.data, malId);
        return { status: "ready", entry, title: displayTitle(entry), hints: buildHints(entry, cast) };
    }, [catalog, characters, malId]);
};
