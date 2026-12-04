/*
 * useSwipeGesture — pointer-events swipe detection for the deck and the
 * image viewer.
 *
 * What you get back:
 *   - `handlers` to spread onto the swipeable element
 *   - `dx` (horizontal offset while dragging), `dragging` (bool), and
 *     `width` (element width at drag start, for progress maths)
 *
 * Why it works the way it does:
 *   - Pointer capture is only taken once the gesture is clearly a horizontal
 *     drag. Capturing on pointerdown (the old behaviour) re-targeted the
 *     follow-up `click` to the container, so the "Teken dit!" button on the
 *     card silently did nothing.
 *   - Vertical movement is handed back to the browser (touch-action: pan-y
 *     on the element), so the page still scrolls on phones.
 *   - After a real drag we swallow the click that follows the release —
 *     otherwise letting go above the button would pick the anime.
 *   - The swipe decision itself (threshold + flick velocity) lives in
 *     lib/swipe.js so it can be unit-tested.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { classifyIntent, classifyRelease, releaseVelocity } from "../lib/swipe.js";

const MAX_SAMPLES = 6;

export const useSwipeGesture = ({ onSwipe, enabled = true }) => {
    const [drag, setDrag] = useState({ dx: 0, dragging: false, width: 0 });
    const gestureRef = useRef(null);
    const suppressClickRef = useRef(false);
    const onSwipeRef = useRef(onSwipe);

    useEffect(() => {
        onSwipeRef.current = onSwipe;
    }, [onSwipe]);

    const onPointerDown = useCallback(
        (event) => {
            // Any new press starts clean, even while the deck is busy.
            suppressClickRef.current = false;
            if (!enabled) return;
            // A second finger during a real drag is ignored. A stale
            // "pending" gesture (released outside the element, so we never
            // saw its pointerup) is simply replaced.
            if (gestureRef.current?.mode === "drag") return;
            if (event.pointerType === "mouse" && event.button !== 0) return;
            gestureRef.current = {
                id: event.pointerId,
                element: event.currentTarget,
                startX: event.clientX,
                startY: event.clientY,
                width: event.currentTarget.offsetWidth,
                mode: "pending",
                samples: [{ x: event.clientX, t: event.timeStamp }],
            };
        },
        [enabled]
    );

    const onPointerMove = useCallback((event) => {
        const g = gestureRef.current;
        if (!g || g.id !== event.pointerId) return;

        // Mouse moving with no button held: the press ended somewhere we did
        // not hear about (released outside before capture). Forget it, or a
        // plain hover would start dragging the card.
        if (event.pointerType === "mouse" && event.buttons === 0) {
            gestureRef.current = null;
            if (g.mode === "drag") setDrag({ dx: 0, dragging: false, width: g.width });
            return;
        }

        const dx = event.clientX - g.startX;
        const dy = event.clientY - g.startY;

        if (g.mode === "pending") {
            const intent = classifyIntent({ dx, dy });
            if (intent === "pending") return;
            if (intent === "vertical") {
                gestureRef.current = null;
                return;
            }
            g.mode = "drag";
            try {
                g.element.setPointerCapture(event.pointerId);
            } catch {
                // The pointer may already be gone (fast flick on a slow
                // device); the drag still works within the element.
            }
        }

        g.samples.push({ x: event.clientX, t: event.timeStamp });
        if (g.samples.length > MAX_SAMPLES) g.samples.shift();
        setDrag({ dx, dragging: true, width: g.width });
    }, []);

    const finish = useCallback((event, cancelled) => {
        const g = gestureRef.current;
        if (!g || g.id !== event.pointerId) return;
        gestureRef.current = null;
        if (g.mode !== "drag") return;

        setDrag({ dx: 0, dragging: false, width: g.width });
        if (cancelled) return;

        // The browser fires `click` right after this pointerup (same task),
        // so swallow exactly that one and drop the flag on the next tick —
        // a later keyboard "click" on the button must never be eaten.
        suppressClickRef.current = true;
        window.setTimeout(() => {
            suppressClickRef.current = false;
        }, 0);

        const dx = event.clientX - g.startX;
        const direction = classifyRelease({
            dx,
            velocityX: releaseVelocity(g.samples),
            width: g.width,
        });
        if (direction) onSwipeRef.current?.(direction);
    }, []);

    const onPointerUp = useCallback((event) => finish(event, false), [finish]);
    const onPointerCancel = useCallback((event) => finish(event, true), [finish]);
    // Capture can be lost without a pointerup (element removed, alt-tab);
    // treat it as a cancel so the card snaps back instead of sticking.
    const onLostPointerCapture = useCallback((event) => finish(event, true), [finish]);

    const onClickCapture = useCallback((event) => {
        if (!suppressClickRef.current) return;
        suppressClickRef.current = false;
        event.preventDefault();
        event.stopPropagation();
    }, []);

    return {
        dx: drag.dx,
        dragging: drag.dragging,
        width: drag.width,
        handlers: {
            onPointerDown,
            onPointerMove,
            onPointerUp,
            onPointerCancel,
            onLostPointerCapture,
            onClickCapture,
        },
    };
};
