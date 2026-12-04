/*
 * useDeck — React state around lib/deck.js.
 *
 * Gives the swipe deck its current card, the cards behind it, and
 * next/previous actions. State is mirrored to sessionStorage so tapping
 * "Teken dit!" and then "Terug naar keuze" lands on the same card instead of
 * reshuffling — the player may want a second look at the one they skipped.
 *
 * The stored deck is tied to the catalog's `generated_at` stamp; a new
 * catalog build invalidates it automatically.
 */

import { useCallback, useEffect, useMemo, useState } from "react";
import {
    advanceDeck,
    buildDeckPool,
    createDeckState,
    ensureLookahead,
    rewindDeck,
} from "../lib/deck.js";

const STORAGE_KEY = "ap:deck:v1";

const readStored = (stamp, poolIds) => {
    try {
        const raw = sessionStorage.getItem(STORAGE_KEY);
        if (!raw) return null;
        const stored = JSON.parse(raw);
        if (stored?.stamp !== stamp || !Array.isArray(stored.order)) return null;
        const order = stored.order.filter((id) => poolIds.has(id));
        const position = Math.min(Math.max(0, stored.position | 0), order.length - 1);
        return order.length > 0 ? { order, position } : null;
    } catch {
        return null;
    }
};

const writeStored = (stamp, state) => {
    try {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ stamp, ...state }));
    } catch {
        // Storage full or blocked — the deck still works, it just reshuffles
        // after navigation.
    }
};

export const useDeck = (catalog) => {
    const pool = useMemo(() => buildDeckPool(catalog), [catalog]);
    const byId = useMemo(() => new Map(pool.map((e) => [e.mal_id, e])), [pool]);
    const stamp = catalog.generated_at ?? "unknown";

    const [state, setState] = useState(() => {
        const restored = readStored(stamp, new Set(byId.keys()));
        return restored ? ensureLookahead(restored, pool) : createDeckState(pool);
    });

    useEffect(() => {
        if (import.meta.env.DEV) console.info(`[deck] pool size ${pool.length}`);
    }, [pool]);

    useEffect(() => {
        writeStored(stamp, state);
    }, [stamp, state]);

    const advance = useCallback(() => setState((s) => advanceDeck(s, pool)), [pool]);
    const goBack = useCallback(() => setState((s) => rewindDeck(s)), []);

    const at = (offset) => byId.get(state.order[state.position + offset]) ?? null;

    return {
        poolSize: pool.length,
        current: at(0),
        upcoming: [at(1), at(2)],
        previous: state.position > 0 ? at(-1) : null,
        advance,
        goBack,
    };
};
