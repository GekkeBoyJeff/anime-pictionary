/*
 * Inspiratiescherm — "here is what you're drawing".
 *
 * Shows cover, title, year, genres and the three hints. Each hint has one
 * picture of exactly what it names plus an English search link for more
 * references. Tapping a picture opens it large; arrow keys / swipes move
 * between the three.
 *
 * Hints come from static data (src/lib/hints.js via useAnimeHints), so the
 * drawing screen shows the very same three after "Start 60 sec timer".
 */

import { useEffect, useState } from "react";
import { useLocation, useParams } from "wouter";
import { Button } from "../components/ui/Button.jsx";
import { Link } from "../components/ui/Link.jsx";
import { Content } from "../components/ui/Content.jsx";
import { Media } from "../components/ui/Media.jsx";
import { ImageViewer } from "../components/ui/ImageViewer.jsx";
import { DacLogo } from "../components/brand/DacLogo.jsx";
import { HintImage, ReferenceLink } from "../components/player/HintReference.jsx";
import { useAnimeHints } from "../hooks/useAnimeHints.js";
import { startRound } from "../lib/countdown.js";
import { genreLabel } from "../lib/genres.js";

const LoadingState = () => (
    <main className="page-fade-in mx-auto flex w-full max-w-3xl flex-1 items-center justify-center px-5 py-16">
        <Content muted value="Een oproep doen aan de geesten…" />
    </main>
);

const MissingState = () => (
    <main className="page-fade-in mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center gap-4 px-5 py-16 text-center">
        <h1 className="font-display text-4xl text-sumi">Geest niet gevonden</h1>
        <Content muted value="Deze anime zit niet in onze catalog. Probeer een andere." />
        <Link variant="button" href="/">
            Terug naar keuze
        </Link>
    </main>
);

/*
 * Pre-reveal placeholder with the same shape as the real grid, so the page
 * does not jump when the hints appear. Hints stay hidden until the player
 * is ready — a moment to compose themselves after walking on stage.
 */
const HiddenHints = ({ onReveal }) => (
    <div className="flex flex-col items-center gap-5">
        <ol aria-hidden className="grid w-full grid-cols-3 gap-3 md:gap-4">
            {[0, 1, 2].map((i) => (
                <li
                    key={i}
                    className="flex h-28 items-center justify-center rounded-lg border border-dashed border-sumi/20 bg-washi-soft/60 md:h-32"
                >
                    <span className="font-display text-5xl leading-none text-spirit/25 md:text-6xl">
                        {String(i + 1).padStart(2, "0")}
                    </span>
                </li>
            ))}
        </ol>

        <Button variant="lantern" size="xl" onClick={onReveal} className="w-full max-w-sm">
            <span aria-hidden>👁️</span>
            Toon hints
        </Button>

        <p className="max-w-xs text-center text-xs text-muted">
            Tik zodra je klaar bent om te zien wat je tekent.
        </p>
    </div>
);

const HintCard = ({ hint, index, onOpenImage }) => (
    <li
        className="stagger-in flex gap-4 rounded-lg border border-sumi/15 bg-washi-soft p-4 shadow-(--shadow-card) md:flex-col md:gap-3"
        style={{ "--stagger-index": index }}
    >
        <div className="flex min-w-0 flex-1 flex-col gap-2">
            <div className="flex items-baseline gap-3">
                <span aria-hidden className="font-display text-3xl leading-none text-spirit/40">
                    {String(index + 1).padStart(2, "0")}
                </span>
                <span className="font-serif text-lg font-bold leading-snug text-sumi md:text-xl">
                    {hint.text}
                </span>
            </div>
            <ReferenceLink query={hint.query} />
        </div>
        <HintImage
            hint={hint}
            onOpen={onOpenImage}
            className="order-first w-24 flex-none md:order-none md:w-full"
        />
    </li>
);

export const Inspiratiescherm = () => {
    const params = useParams();
    const [, setLocation] = useLocation();
    const malId = Number.parseInt(params.malId, 10);
    const anime = useAnimeHints(malId);

    const [hintsRevealed, setHintsRevealed] = useState(false);
    const [viewerIndex, setViewerIndex] = useState(null);

    // A different anime means a fresh, hidden hint panel.
    useEffect(() => {
        setHintsRevealed(false);
        setViewerIndex(null);
    }, [malId]);

    if (anime.status === "loading") return <LoadingState />;
    if (anime.status !== "ready") return <MissingState />;

    const { entry, title, hints } = anime;
    const withImages = hints.filter((h) => h.image);

    const handleStart = () => {
        startRound(entry.mal_id);
        setLocation(`/anime/${entry.mal_id}/draw`);
    };

    return (
        <main className="page-fade-in relative mx-auto flex w-full max-w-3xl flex-1 flex-col gap-7 px-5 py-6 md:gap-10 md:px-8 md:py-10">
            <nav className="flex items-center justify-between gap-3">
                <Link variant="nav" href="/" className="inline-flex items-center gap-1.5">
                    <span aria-hidden>←</span> Terug naar keuze
                </Link>
                <Link
                    href="/"
                    variant="nav"
                    className="flex items-center gap-1.5 text-sumi/70 no-underline hover:text-sumi"
                    aria-label="Dutch Anime Community home"
                >
                    <DacLogo size={24} />
                </Link>
            </nav>

            <header className="grid grid-cols-[104px_1fr] gap-4 md:grid-cols-[180px_1fr] md:gap-6">
                {entry.picture ? (
                    <Media
                        src={entry.picture}
                        alt={`${title} cover`}
                        priority
                        width={400}
                        height={600}
                        figureClassName="overflow-hidden rounded-lg border border-sumi/15 shadow-(--shadow-card)"
                        className="aspect-2/3 object-cover"
                    />
                ) : null}
                <div className="flex min-w-0 flex-col gap-2">
                    {entry.year ? (
                        <span className="font-serif text-xs uppercase tracking-[0.22em] text-spirit">
                            {entry.year}
                        </span>
                    ) : null}
                    <h1 className="font-display text-3xl leading-[1.05] tracking-tight text-sumi md:text-hero">
                        {title}
                    </h1>
                    {entry.genres?.length ? (
                        <ul className="mt-1 flex flex-wrap gap-1">
                            {entry.genres.slice(0, 5).map((genre) => (
                                <li
                                    key={genre}
                                    className="rounded-full border border-sumi/15 bg-washi-soft px-2 py-0.5 text-[11px] tracking-wide text-muted"
                                >
                                    {genreLabel(genre)}
                                </li>
                            ))}
                        </ul>
                    ) : null}
                </div>
            </header>

            <section aria-labelledby="hints-heading" className="flex flex-col gap-4">
                <div className="flex items-baseline justify-between gap-3">
                    <h2
                        id="hints-heading"
                        className="font-display text-2xl leading-none tracking-tight text-sumi md:text-section"
                    >
                        Teken deze 3 dingen
                    </h2>
                    <span className="font-serif text-xs uppercase tracking-widest text-muted">60 sec</span>
                </div>

                {hintsRevealed ? (
                    <ol className="grid grid-cols-1 gap-3 md:grid-cols-3 md:gap-4">
                        {hints.map((hint, index) => (
                            <HintCard
                                key={hint.text}
                                hint={hint}
                                index={index}
                                onOpenImage={() => setViewerIndex(withImages.indexOf(hint))}
                            />
                        ))}
                    </ol>
                ) : (
                    <HiddenHints onReveal={() => setHintsRevealed(true)} />
                )}
            </section>

            {hintsRevealed ? (
                <div className="sticky bottom-4 z-10 flex justify-center md:bottom-6">
                    <Button variant="danger" size="xl" onClick={handleStart} className="w-full max-w-sm">
                        Start 60 sec timer
                    </Button>
                </div>
            ) : null}

            <ImageViewer
                variant="gallery"
                open={viewerIndex !== null && viewerIndex >= 0}
                onClose={() => setViewerIndex(null)}
                startIndex={Math.max(0, viewerIndex ?? 0)}
                images={withImages.map((h) => h.image.url)}
                caption={(_url, i) => {
                    const hint = withImages[i];
                    if (!hint) return null;
                    const number = hints.indexOf(hint) + 1;
                    const label = hint.image.label && hint.image.label !== hint.text ? ` — ${hint.image.label}` : "";
                    return `Hint ${number} · ${hint.text}${label}`;
                }}
            />
        </main>
    );
};
