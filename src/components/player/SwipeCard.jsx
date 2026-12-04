/*
 * SwipeCard — one anime card in the swipe deck.
 *
 * Purely presentational: position, drag offset and animation come in through
 * `style`/`className` from AnimeSwipeDeck. The card only knows how to look.
 *
 * Details that matter on stage:
 *   - The cover's dominant colour (from AniList) paints the card while the
 *     image loads, so a slow con-wifi never shows a white rectangle.
 *   - `dragProgress` fades in a "Volgende" stamp so the player sees the card
 *     will be skipped before they let go.
 *   - Only the top card is interactive; cards behind it ignore pointers.
 */

import { cn } from "../../lib/cn.js";
import { displayTitle } from "../../lib/catalog.js";
import { entryGenreLabels } from "../../lib/genres.js";

const TYPE_LABELS = { TV: "Serie", ONA: "Online serie", MOVIE: "Film", OVA: "OVA", SPECIAL: "Special" };

const Stamp = ({ progress }) => (
    <span
        aria-hidden
        className={cn(
            "pointer-events-none absolute left-1/2 top-6 -translate-x-1/2 -rotate-6",
            "rounded-md border-2 border-washi-soft px-3 py-1",
            "font-display text-2xl uppercase tracking-widest text-washi-soft",
            "bg-sumi/40 backdrop-blur-sm"
        )}
        style={{ opacity: progress }}
    >
        Volgende
    </span>
);

export const SwipeCard = ({
    entry,
    depth = 0,
    active = false,
    dragProgress = 0,
    onPick,
    className,
    style,
    ...rest
}) => {
    const genres = entryGenreLabels(entry, 3);
    const meta = [
        entry.year,
        TYPE_LABELS[entry.type] ?? entry.type,
        entry.episodes > 1 ? `${entry.episodes} afl.` : null,
    ].filter(Boolean);

    return (
        <article
            className={cn(
                "absolute inset-0 overflow-hidden rounded-lg border border-sumi/15",
                "shadow-(--shadow-pop) will-change-transform",
                active ? "cursor-grab active:cursor-grabbing" : "pointer-events-none",
                className
            )}
            style={{ backgroundColor: entry.color ?? "var(--color-washi-deep)", ...style }}
            aria-hidden={depth > 0 ? true : undefined}
            {...rest}
        >
            {entry.picture ? (
                <img
                    src={entry.picture}
                    alt=""
                    draggable={false}
                    loading="eager"
                    decoding="async"
                    fetchPriority={depth === 0 ? "high" : "low"}
                    className="absolute inset-0 h-full w-full object-cover"
                />
            ) : (
                <div className="absolute inset-0 bg-linear-to-br from-spirit/40 to-lantern/30" />
            )}

            {/* Readable gradient so text stays legible on any cover art */}
            <div
                aria-hidden
                className="absolute inset-x-0 bottom-0 h-2/3 bg-linear-to-t from-sumi/90 via-sumi/50 to-transparent"
            />

            {active && dragProgress > 0 ? <Stamp progress={dragProgress} /> : null}

            <div className="absolute inset-x-0 bottom-0 flex flex-col gap-3 p-5 text-washi-soft">
                <div className="flex flex-col gap-1">
                    <h3 className="font-display text-3xl leading-tight tracking-tight md:text-4xl">
                        {displayTitle(entry)}
                    </h3>
                    <p className="text-xs text-washi-soft/80">{meta.join(" · ")}</p>
                    {genres.length ? (
                        <ul className="mt-1.5 flex flex-wrap gap-1">
                            {genres.map((genre) => (
                                <li
                                    key={genre}
                                    className="rounded-full border border-washi-soft/30 bg-sumi/40 px-2 py-0.5 text-[11px] tracking-wide backdrop-blur-sm"
                                >
                                    {genre}
                                </li>
                            ))}
                        </ul>
                    ) : null}
                </div>

                {active && onPick ? (
                    <button
                        type="button"
                        onClick={() => onPick(entry)}
                        className={cn(
                            "h-12 w-full rounded-md bg-vermillion font-semibold tracking-tight text-washi-soft",
                            "shadow-[0_8px_20px_-8px_oklch(58%_0.22_28/.6)]",
                            "transition hover:bg-vermillion/90 active:translate-y-px",
                            "focus-ring"
                        )}
                    >
                        Teken dit!
                    </button>
                ) : null}
            </div>
        </article>
    );
};
