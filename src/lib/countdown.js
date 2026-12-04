/*
 * Round timing — survives a refresh on the Tekenscherm.
 *
 * Problem we are solving: on stage, a bumped laptop can cause a refresh
 * mid-round. The countdown must keep its remaining time instead of handing
 * the drawer a fresh 60 seconds. (The hints need no saving: they are built
 * from static data and come out identical on every screen.)
 *
 * How: when a round starts we store its start time in sessionStorage keyed
 * by MAL id; the timer renders `total - (now - startedAt)`.
 *
 * sessionStorage (not localStorage) scopes to the tab — closing the tab ends
 * the round. That is what we want: leaving the stage ends the round.
 *
 * Every storage call is guarded: Safari private mode or a locked-down
 * browser can throw on access, and "Start timer" must still work. In that
 * case the round lives in `memoryRounds` for the life of the page.
 */

const STORAGE_PREFIX = "ap:round:";
const keyFor = (malId) => `${STORAGE_PREFIX}${malId}`;
const memoryRounds = new Map();

const storageGet = (key) => {
    try {
        return sessionStorage.getItem(key) ?? memoryRounds.get(key) ?? null;
    } catch {
        return memoryRounds.get(key) ?? null;
    }
};

const storageSet = (key, value) => {
    memoryRounds.set(key, value);
    try {
        sessionStorage.setItem(key, value);
    } catch {
        // Kept in memory above — enough for this tab's round.
    }
};

const storageRemove = (key) => {
    memoryRounds.delete(key);
    try {
        sessionStorage.removeItem(key);
    } catch {
        // Nothing stored there anyway.
    }
};

/**
 * Start time of a stored round, or null. Accepts both the bare timestamp
 * older builds wrote and the `{ startedAt }` object, so a deploy during an
 * event never breaks a running round.
 */
const readStartedAt = (malId) => {
    if (typeof window === "undefined") return null;
    const raw = storageGet(keyFor(malId));
    if (!raw) return null;
    try {
        const parsed = JSON.parse(raw);
        const startedAt = typeof parsed === "number" ? parsed : parsed?.startedAt;
        return Number.isFinite(startedAt) ? startedAt : null;
    } catch {
        return null;
    }
};

/** Start (or restart) the round for a MAL id. */
export const startRound = (malId) => {
    if (typeof window === "undefined") return;
    storageSet(keyFor(malId), JSON.stringify({ startedAt: Date.now() }));
};

/**
 * Remaining seconds for a round. Returns `totalSeconds` if the round has not
 * started; 0 once time is up.
 */
export const getRemainingSeconds = (malId, totalSeconds) => {
    const startedAt = readStartedAt(malId);
    if (startedAt === null) return totalSeconds;
    const elapsed = Math.floor((Date.now() - startedAt) / 1000);
    return Math.max(0, totalSeconds - elapsed);
};

/** Clear a round. Used after the user taps "Volgende ronde". */
export const clearRound = (malId) => {
    if (typeof window === "undefined") return;
    storageRemove(keyFor(malId));
};
