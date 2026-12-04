/*
 * Gesture classification — the decisions that make the deck feel "right":
 * when does a touch become a drag, and when does a release count as a swipe.
 */

import { describe, expect, it } from "vitest";
import { classifyIntent, classifyRelease, releaseVelocity, swipeThreshold } from "./swipe.js";

describe("classifyIntent", () => {
    it("waits until the finger has moved past the slop radius", () => {
        expect(classifyIntent({ dx: 3, dy: 2 })).toBe("pending");
    });

    it("treats mostly-horizontal movement as a card drag", () => {
        expect(classifyIntent({ dx: 14, dy: 5 })).toBe("horizontal");
        expect(classifyIntent({ dx: -14, dy: 5 })).toBe("horizontal");
    });

    it("leaves mostly-vertical movement to the page so scrolling still works", () => {
        expect(classifyIntent({ dx: 5, dy: 14 })).toBe("vertical");
    });
});

describe("swipeThreshold", () => {
    it("scales with card width within sane bounds", () => {
        expect(swipeThreshold(400)).toBeCloseTo(100);
        expect(swipeThreshold(100)).toBe(60);
        expect(swipeThreshold(2000)).toBe(140);
    });
});

describe("classifyRelease", () => {
    it("swipes once the drag passes the threshold", () => {
        expect(classifyRelease({ dx: 120, velocityX: 0, width: 400 })).toBe("right");
        expect(classifyRelease({ dx: -120, velocityX: 0, width: 400 })).toBe("left");
    });

    it("snaps back for a short, slow drag", () => {
        expect(classifyRelease({ dx: 40, velocityX: 0.1, width: 400 })).toBeNull();
    });

    it("accepts a short but fast flick", () => {
        expect(classifyRelease({ dx: -45, velocityX: -0.9, width: 400 })).toBe("left");
    });

    it("ignores a flick that moves back against the drag direction", () => {
        expect(classifyRelease({ dx: 45, velocityX: -0.9, width: 400 })).toBeNull();
    });
});

describe("releaseVelocity", () => {
    it("measures speed over the most recent samples only", () => {
        const samples = [
            { x: 0, t: 0 },
            { x: 10, t: 200 },
            { x: 20, t: 250 },
            { x: 80, t: 300 },
        ];
        // Only samples within the last 100ms count: (80 - 10) / (300 - 200).
        expect(releaseVelocity(samples)).toBeCloseTo(0.7);
    });

    it("returns 0 without enough samples", () => {
        expect(releaseVelocity([{ x: 0, t: 0 }])).toBe(0);
    });
});
