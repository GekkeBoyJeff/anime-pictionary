/*
 * useDismissableDetails — close a <details> dropdown on outside click or
 * Escape, like every other menu people know.
 *
 * Native <details> only toggles on its own <summary>. Left open, the genre
 * sheet covered the results and also paused the deck's arrow-key controls
 * (AnimeSwipeDeck ignores keys while any details[open] exists).
 */

import { useEffect } from "react";

export const useDismissableDetails = (ref) => {
    useEffect(() => {
        const close = () => {
            if (ref.current?.open) ref.current.open = false;
        };
        const onPointerDown = (event) => {
            if (ref.current?.open && !ref.current.contains(event.target)) close();
        };
        const onKeyDown = (event) => {
            if (event.key !== "Escape" || !ref.current?.open) return;
            close();
            ref.current.querySelector("summary")?.focus();
        };
        document.addEventListener("pointerdown", onPointerDown);
        document.addEventListener("keydown", onKeyDown);
        return () => {
            document.removeEventListener("pointerdown", onPointerDown);
            document.removeEventListener("keydown", onKeyDown);
        };
    }, [ref]);
};
