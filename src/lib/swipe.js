/*
 * Swipe gesture maths, kept free of React so the thresholds can be tuned
 * and tested in isolation. The hook in hooks/useSwipeGesture.js feeds raw
 * pointer data in here and only acts on the answers.
 *
 * Tuning notes:
 *   - SLOP_PX: how far a finger may wander before we decide what it is
 *     doing. Too small and every tap becomes a tiny drag (the old deck
 *     swallowed taps on "Teken dit!" this way); too large and the card
 *     feels sticky.
 *   - The threshold scales with card width so a phone and the stage
 *     laptop need a similar *proportion* of the card to be thrown.
 *   - Flicks: a fast short throw is how people actually swipe on phones,
 *     so speed alone can trigger a swipe once a minimal distance is met.
 */

const SLOP_PX = 10;
const THRESHOLD_RATIO = 0.25;
const THRESHOLD_MIN = 60;
const THRESHOLD_MAX = 140;
const FLICK_VELOCITY = 0.5; // px per ms
const FLICK_MIN_DISTANCE = 30;
const VELOCITY_WINDOW_MS = 100;

/** "pending" until the slop radius is passed, then the dominant axis. */
export const classifyIntent = ({ dx, dy }) => {
    if (Math.abs(dx) < SLOP_PX && Math.abs(dy) < SLOP_PX) return "pending";
    return Math.abs(dx) > Math.abs(dy) ? "horizontal" : "vertical";
};

export const swipeThreshold = (width) =>
    Math.min(THRESHOLD_MAX, Math.max(THRESHOLD_MIN, width * THRESHOLD_RATIO));

/**
 * Horizontal velocity (px/ms) over the last VELOCITY_WINDOW_MS of samples.
 * Using only the tail means a slow drag that ends in a flick counts as fast.
 */
export const releaseVelocity = (samples) => {
    if (samples.length < 2) return 0;
    const last = samples[samples.length - 1];
    const first = samples.find((s) => last.t - s.t <= VELOCITY_WINDOW_MS) ?? samples[0];
    const dt = last.t - first.t;
    return dt > 0 ? (last.x - first.x) / dt : 0;
};

/** "left" | "right" when the release should throw the card, else null. */
export const classifyRelease = ({ dx, velocityX, width }) => {
    const direction = dx > 0 ? "right" : "left";
    if (Math.abs(dx) >= swipeThreshold(width)) return direction;

    const isFlick =
        Math.abs(velocityX) >= FLICK_VELOCITY &&
        Math.abs(dx) >= FLICK_MIN_DISTANCE &&
        Math.sign(velocityX) === Math.sign(dx);
    return isFlick ? direction : null;
};

/** 0 → 1 progress towards the swipe threshold, used for visual feedback. */
export const swipeProgress = (dx, width) => Math.min(1, Math.abs(dx) / swipeThreshold(width));
