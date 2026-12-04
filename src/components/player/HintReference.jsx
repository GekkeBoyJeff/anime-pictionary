/*
 * HintReference — the reference material for one hint:
 *   - HintImage: the one reference for exactly what the hint names — a line
 *     icon for objects ("draw it like this"), a portrait for characters, or
 *     the cover for obscure titles.
 *   - ReferenceLink: an English Google Images search for more references.
 *     The query is shown in the link text, so the player can see what will
 *     be searched before they tap it.
 *
 * Kept as two pieces because the inspiration screen and the drawing screen
 * lay them out differently.
 */

import { useState } from "react";
import { cn } from "../../lib/cn.js";
import { googleImagesUrl } from "../../lib/reference-search.js";
import { HintIcon } from "./HintIcon.jsx";

export const HintImage = ({ hint, onOpen, className }) => {
    const [state, setState] = useState("loading"); // "loading" | "loaded" | "failed"

    if (hint.icon) return <HintIcon name={hint.icon} label={hint.text} className={className} />;

    if (!hint.image || state === "failed") {
        return (
            <div
                aria-hidden
                className={cn("aspect-3/4 rounded-md border border-dashed border-sumi/20 bg-washi-soft", className)}
            />
        );
    }

    return (
        <button
            type="button"
            onClick={onOpen}
            className={cn(
                "group relative block aspect-3/4 overflow-hidden rounded-md bg-washi-deep",
                "focus-ring transition-transform duration-150 hover:scale-[1.02]",
                state === "loading" && "skeleton",
                className
            )}
            aria-label={`Bekijk referentie: ${hint.image.label ?? hint.text}`}
        >
            <img
                src={hint.image.url}
                alt={hint.image.label ?? hint.text}
                decoding="async"
                referrerPolicy="no-referrer"
                data-loaded={state === "loaded" ? "true" : undefined}
                onLoad={() => setState("loaded")}
                onError={() => setState("failed")}
                className={cn(
                    "absolute inset-0 h-full w-full object-cover object-top",
                    state === "loaded" ? "opacity-100" : "opacity-0"
                )}
            />
            {hint.image.label ? (
                <span className="absolute inset-x-0 bottom-0 truncate bg-linear-to-t from-sumi/85 to-transparent px-2 pb-1.5 pt-5 text-left text-xs font-medium leading-tight text-washi-soft">
                    {hint.image.label}
                </span>
            ) : null}
        </button>
    );
};

export const ReferenceLink = ({ query, className }) => (
    <a
        href={googleImagesUrl(query)}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(
            "inline-flex w-fit max-w-full items-start gap-1 text-xs leading-snug text-muted hover:text-spirit focus-ring",
            className
        )}
    >
        <span aria-hidden>🔎</span>
        <span>
            Meer referenties: <span className="italic">{query}</span> →
        </span>
    </a>
);
