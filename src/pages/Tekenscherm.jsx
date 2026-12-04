/*
 * Tekenscherm — wraps StageTimer with the anime's title and hints.
 *
 * Hints come from the same static data and the same pure function as on the
 * inspiration screen (useAnimeHints), so they are identical — even after a
 * refresh mid-round.
 */

import { useParams } from "wouter";
import { StageTimer } from "../components/player/StageTimer.jsx";
import { useAnimeHints } from "../hooks/useAnimeHints.js";
import { Link } from "../components/ui/Link.jsx";

export const Tekenscherm = () => {
    const params = useParams();
    const malId = Number.parseInt(params.malId, 10);
    const anime = useAnimeHints(malId);

    if (anime.status === "loading") {
        return (
            <main className="flex flex-1 items-center justify-center">
                <span className="font-display text-3xl text-muted">…</span>
            </main>
        );
    }

    if (anime.status !== "ready") {
        return (
            <main className="flex flex-1 flex-col items-center justify-center gap-4 px-5 text-center">
                <span className="font-display text-3xl text-sumi">Ronde niet gevonden</span>
                <Link variant="button" href="/">
                    Terug naar keuze
                </Link>
            </main>
        );
    }

    return <StageTimer malId={anime.entry.mal_id} hints={anime.hints} animeTitle={anime.title} />;
};
