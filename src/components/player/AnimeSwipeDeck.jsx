/*
 * AnimeSwipeDeck — the "just give me something" stack on the home screen.
 *
 * Interaction:
 *   - Swipe/flick the top card either way, or press "Volgende" / → / PageDown
 *     (presenter clickers send those) for the next anime.
 *   - "Vorige" / ← / PageUp brings the last skipped card back.
 *   - "Teken dit!" on the card (or Enter) picks it.
 *
 * Rendering: three cards, keyed by MAL id — the top card, the peek card
 * behind it, and a hidden third card whose cover is already loading. Because
 * keys follow the anime and not the slot, the peek card *is* the next top
 * card: when the top card flies off nothing remounts, so covers never flash.
 * Cards are listed in a fixed order (top → back) with explicit z-index so
 * React never has to move DOM nodes, which would restart CSS transitions.
 *
 * Which anime appear, and in which order, is decided in lib/deck.js.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation } from "wouter";
import { ArrowRight, Undo2 } from "lucide-react";
import { useDeck } from "../../hooks/useDeck.js";
import { useSwipeGesture } from "../../hooks/useSwipeGesture.js";
import { swipeProgress } from "../../lib/swipe.js";
import { cn } from "../../lib/cn.js";
import { displayTitle } from "../../lib/catalog.js";
import { SwipeCard } from "./SwipeCard.jsx";

const EXIT_MS = 300;
const SETTLE = "transform 260ms cubic-bezier(.2,.8,.2,1), opacity 260ms ease-out";

/** Rest pose per depth: 0 = top, 1 = peeking behind, 2 = hidden, preloading. */
const REST = [
    { transform: "translate3d(0, 0, 0) rotate(0deg)", opacity: 1 },
    { transform: "translate3d(0, 12px, 0) scale(0.95)", opacity: 1 },
    { transform: "translate3d(0, 24px, 0) scale(0.9)", opacity: 0 },
];

const isTypingTarget = (el) =>
    el instanceof HTMLElement &&
    (el.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName));

const RoundButton = ({ label, onClick, disabled, children }) => (
    <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        aria-label={label}
        title={label}
        className={cn(
            "inline-flex size-14 items-center justify-center rounded-full md:size-16",
            "border border-sumi/30 bg-washi-soft text-sumi shadow-(--shadow-card)",
            "transition-[transform,box-shadow,opacity] duration-150",
            "hover:bg-washi-deep hover:shadow-(--shadow-card-hover) active:translate-y-px",
            "disabled:pointer-events-none disabled:opacity-35",
            "focus-ring"
        )}
    >
        {children}
    </button>
);

export const AnimeSwipeDeck = ({ catalog }) => {
    const [, setLocation] = useLocation();
    const deck = useDeck(catalog);
    const [exit, setExit] = useState(null); // { id, direction } while flying off
    const [returningId, setReturningId] = useState(null);
    const exitTimerRef = useRef(null);
    const deckRef = useRef(null);

    useEffect(() => () => window.clearTimeout(exitTimerRef.current), []);

    const current = deck.current;

    const next = useCallback(
        (direction = "left") => {
            if (exit || !current) return;
            setReturningId(null);
            setExit({ id: current.mal_id, direction });
            exitTimerRef.current = window.setTimeout(() => {
                deck.advance();
                setExit(null);
            }, EXIT_MS);
        },
        [exit, current, deck]
    );

    const back = useCallback(() => {
        if (exit || !deck.previous) return;
        setReturningId(deck.previous.mal_id);
        deck.goBack();
    }, [exit, deck]);

    const pick = useCallback((entry) => setLocation(`/anime/${entry.mal_id}`), [setLocation]);

    const gesture = useSwipeGesture({ onSwipe: next, enabled: !exit && Boolean(current) });

    // Keyboard + presenter-clicker support. Ignored while typing in the
    // search box or while a disclosure menu (genre/season) is open.
    useEffect(() => {
        const onKey = (event) => {
            if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
            if (isTypingTarget(event.target) || document.querySelector("details[open]")) return;

            if (event.key === "ArrowRight" || event.key === "PageDown") {
                event.preventDefault();
                next("left");
            } else if (event.key === "ArrowLeft" || event.key === "PageUp") {
                event.preventDefault();
                back();
            } else if (event.key === "Enter") {
                // Only when nothing else is focused — Enter on a focused
                // button should keep doing what that button does.
                const focus = document.activeElement;
                if (current && (focus === document.body || focus === deckRef.current)) {
                    event.preventDefault();
                    pick(current);
                }
            }
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [next, back, pick, current]);

    const cards = [current, ...deck.upcoming];
    const progress = gesture.dragging ? swipeProgress(gesture.dx, gesture.width) : 0;

    const styleFor = (entry, depth) => {
        if (depth === 0 && exit?.id === entry.mal_id) {
            const sign = exit.direction === "right" ? 1 : -1;
            return {
                transform: `translate3d(${sign * 130}%, 30px, 0) rotate(${sign * 22}deg)`,
                opacity: 0,
                transition: `transform ${EXIT_MS}ms cubic-bezier(.4,.1,.6,1), opacity ${EXIT_MS}ms ease-in`,
            };
        }
        if (depth === 0) {
            return {
                transform: `translate3d(${gesture.dx}px, 0, 0) rotate(${gesture.dx / 18}deg)`,
                transformOrigin: "50% 110%",
                transition: gesture.dragging ? "none" : SETTLE,
            };
        }
        // While the top card is dragged or leaving, the peek card grows into
        // the top slot so it "arrives" rather than popping in afterwards.
        if (depth === 1 && (exit || progress > 0)) {
            const p = exit ? 1 : progress;
            return {
                transform: `translate3d(0, ${12 * (1 - p)}px, 0) scale(${0.95 + 0.05 * p})`,
                opacity: 1,
                transition: exit ? SETTLE : "none",
            };
        }
        if (depth === 2 && exit) return { ...REST[1], transition: SETTLE };
        return { ...REST[depth], transition: SETTLE };
    };

    if (!current) {
        return <p className="text-center text-sm text-muted">Geen anime om te tonen.</p>;
    }

    return (
        <div className="flex flex-col items-center gap-4">
            <div
                ref={deckRef}
                tabIndex={-1}
                role="group"
                aria-roledescription="kaartenstapel"
                aria-label={`Willekeurige anime: ${displayTitle(current)}`}
                className="relative aspect-3/4 w-full select-none outline-none"
                style={{
                    touchAction: "pan-y",
                    // Fit the whole card plus its buttons on a phone screen.
                    maxWidth: "min(24rem, calc((100svh - 9rem) * 0.75))",
                }}
                {...gesture.handlers}
            >
                {cards.map((entry, depth) =>
                    entry ? (
                        <SwipeCard
                            key={entry.mal_id}
                            entry={entry}
                            depth={depth}
                            active={depth === 0 && !exit}
                            dragProgress={depth === 0 ? progress : 0}
                            onPick={pick}
                            className={entry.mal_id === returningId ? "card-return" : undefined}
                            onAnimationEnd={(event) => {
                                if (event.target === event.currentTarget) setReturningId(null);
                            }}
                            style={{ ...styleFor(entry, depth), zIndex: 3 - depth }}
                        />
                    ) : null
                )}
            </div>

            <div className="flex items-center gap-5">
                <RoundButton label="Vorige anime" onClick={back} disabled={!deck.previous || Boolean(exit)}>
                    <Undo2 aria-hidden className="size-6" />
                </RoundButton>
                <p className="max-w-44 text-center text-xs leading-snug text-muted">
                    Swipe voor een andere, of tik{" "}
                    <strong className="font-semibold text-sumi">Teken dit!</strong>
                </p>
                <RoundButton label="Volgende anime" onClick={() => next("left")} disabled={Boolean(exit)}>
                    <ArrowRight aria-hidden className="size-6 text-spirit" />
                </RoundButton>
            </div>
        </div>
    );
};
