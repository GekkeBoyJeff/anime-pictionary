/*
 * AnimeSearch — top-of-home search experience.
 *
 * Layout:
 *   - Single row: [text input] [Series/Films/Alles] [Seizoen] [Genre]
 *   - Results appear below once any filter is active.
 *   - When the chosen type has few hits but another type has the title
 *     (e.g. "totoro" while "Series" is selected), those appear under
 *     "Ook gevonden" instead of a dead-end "Geen resultaten".
 *
 * Enter in the search box picks the top result: on the stage laptop the
 * presenter types "naruto⏎" and the round is on.
 *
 * Matching/ranking lives in lib/search.js. This component only renders.
 */

import { useDeferredValue, useMemo, useState } from "react";
import { useLocation } from "wouter";
import { cn } from "../../lib/cn.js";
import { displayTitle } from "../../lib/catalog.js";
import { entryGenreLabels } from "../../lib/genres.js";
import { DEFAULT_TYPE_BUCKET, getAllGenres, getAvailableSeasons } from "../../lib/filters.js";
import { searchCatalog } from "../../lib/search.js";
import { SeasonPicker } from "./SeasonPicker.jsx";
import { GenrePicker } from "./GenrePicker.jsx";
import { TypePicker } from "./TypePicker.jsx";

const RESULT_LIMIT = 24;
const TYPE_LABELS = { TV: "Serie", ONA: "Online serie", MOVIE: "Film", OVA: "OVA", SPECIAL: "Special" };

const ResultCard = ({ entry, onPick }) => (
    <button
        type="button"
        onClick={() => onPick(entry.mal_id)}
        className={cn(
            "group flex w-full items-start gap-3 text-left",
            "rounded-md border border-sumi/15 bg-washi-soft p-2.5",
            "hover:border-spirit/60 hover:shadow-(--shadow-card)",
            "transition-[box-shadow,border-color] duration-150",
            "focus-ring"
        )}
    >
        {entry.picture ? (
            <img
                src={entry.picture}
                alt=""
                width={48}
                height={72}
                loading="lazy"
                decoding="async"
                style={{ backgroundColor: entry.color ?? undefined }}
                className="h-18 w-12 flex-none rounded-md bg-washi-deep object-cover"
            />
        ) : (
            <div className="h-18 w-12 flex-none rounded-md bg-washi-deep" />
        )}
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="truncate font-serif font-semibold text-sumi group-hover:text-spirit">
                {displayTitle(entry)}
            </span>
            {entry.title_english && entry.title !== entry.title_english ? (
                <span className="truncate text-xs text-muted/80">{entry.title}</span>
            ) : null}
            <span className="text-xs text-muted">
                {[TYPE_LABELS[entry.type] ?? entry.type, entry.year, entry.episodes > 1 ? `${entry.episodes} afl.` : null]
                    .filter(Boolean)
                    .join(" · ")}
            </span>
            {entry.genres?.length ? (
                <span className="truncate text-xs text-muted/80">
                    {entryGenreLabels(entry, 3).join(" · ")}
                </span>
            ) : null}
        </div>
    </button>
);

const ResultGrid = ({ entries, onPick }) => (
    <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {entries.map((entry) => (
            <li key={entry.mal_id}>
                <ResultCard entry={entry} onPick={onPick} />
            </li>
        ))}
    </ul>
);

export const AnimeSearch = ({ catalog, className }) => {
    const [, setLocation] = useLocation();
    const [text, setText] = useState("");
    const [season, setSeason] = useState(null);
    const [genres, setGenres] = useState([]);
    const [typeBucket, setTypeBucket] = useState(DEFAULT_TYPE_BUCKET);

    // useDeferredValue instead of a fixed debounce: typing stays instant and
    // React renders results as soon as the main thread is free.
    const deferredText = useDeferredValue(text);

    const seasons = useMemo(() => getAvailableSeasons(catalog, 8), [catalog]);
    const allGenres = useMemo(() => getAllGenres(catalog), [catalog]);

    const { results, extra } = useMemo(
        () =>
            searchCatalog(catalog, {
                text: deferredText,
                season,
                genres,
                typeBucket,
                limit: RESULT_LIMIT,
            }),
        [catalog, deferredText, season, genres, typeBucket]
    );

    const hasActiveFilter = deferredText.trim().length > 0 || season !== null || genres.length > 0;

    const handlePick = (malId) => setLocation(`/anime/${malId}`);

    const handleSubmit = (event) => {
        event.preventDefault();
        // Search fresh rather than using the deferred results, so a fast
        // "naruto⏎" never picks what matched "nar".
        const fresh = searchCatalog(catalog, { text, season, genres, typeBucket, limit: 1 });
        const top = fresh.results[0] ?? fresh.extra[0];
        if (top) handlePick(top.mal_id);
    };

    const summary =
        results.length === 0
            ? extra.length > 0
                ? "Niets in deze categorie."
                : "Geen resultaten. Probeer een kortere of andere titel."
            : results.length === RESULT_LIMIT
              ? `Top ${RESULT_LIMIT} resultaten`
              : `${results.length} resultaat${results.length === 1 ? "" : "en"}`;

    return (
        <section aria-label="Zoek anime" className={cn("flex flex-col gap-3", className)}>
            <div className="flex flex-col gap-3 md:flex-row md:items-center">
                <form role="search" onSubmit={handleSubmit} className="relative flex-1">
                    <label>
                        <span className="sr-only">Zoek anime</span>
                        <span
                            aria-hidden
                            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sumi/50"
                        >
                            🔍
                        </span>
                        <input
                            type="search"
                            value={text}
                            onChange={(e) => setText(e.target.value)}
                            placeholder="Zoek anime… (bijv. aot, naruto, frieren)"
                            autoComplete="off"
                            autoCorrect="off"
                            spellCheck={false}
                            enterKeyHint="go"
                            maxLength={80}
                            className={cn(
                                "h-12 w-full rounded-md pl-10 pr-4",
                                "border border-sumi/20 bg-washi-soft",
                                "font-sans text-base text-sumi placeholder:text-muted/70",
                                "focus:border-spirit focus-ring"
                            )}
                        />
                    </label>
                </form>

                <div className="flex flex-wrap items-center gap-2">
                    <TypePicker value={typeBucket} onChange={setTypeBucket} />
                    <SeasonPicker seasons={seasons} value={season} onChange={setSeason} />
                    <GenrePicker genres={allGenres} value={genres} onChange={setGenres} />
                </div>
            </div>

            {hasActiveFilter ? (
                <div className="flex flex-col gap-2" aria-live="polite">
                    <p className="text-xs text-muted">{summary}</p>
                    {results.length > 0 ? <ResultGrid entries={results} onPick={handlePick} /> : null}

                    {extra.length > 0 ? (
                        <>
                            <p className="mt-2 text-xs text-muted">
                                Ook gevonden in andere categorieën:
                            </p>
                            <ResultGrid entries={extra} onPick={handlePick} />
                        </>
                    ) : null}
                </div>
            ) : null}
        </section>
    );
};
