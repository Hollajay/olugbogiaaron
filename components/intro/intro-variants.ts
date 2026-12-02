import type { TargetAndTransition, Variant, Variants } from "motion/react";

/**
 * The intro is a small state machine. Every animated element declares what it
 * looks like in each phase; the root sets `animate={phase}` and Motion
 * propagates the label down the tree.
 *
 *   hidden → enter → idle ──(auto / tap seal)──→ opening → reading ──(auto / tap)──→ leaving → gone
 *
 * IMPORTANT: every element must define *every* phase. When a label is missing,
 * Motion animates the element back to its `initial` values — which made the
 * book snap shut between phases. `phases()` enforces completeness at the type level.
 */
export type Phase = "hidden" | "enter" | "idle" | "opening" | "reading" | "leaving";

const phases = (v: Record<Phase, Variant>): Variants => v;

const LUXE = [0.22, 1, 0.36, 1] as const;
const BOOK = [0.65, 0, 0.35, 1] as const;

export const TIMING = {
  /** Pause on the closed book before it opens itself. */
  idleHold: 1000,
  /** Time to read the invitation before the page turns. */
  readHold: 2800,
  /** Safety net: never trap the visitor behind the intro. */
  watchdog: 16000,
} as const;

const visible: TargetAndTransition = { opacity: 1 };

export const overlayV = phases({
  hidden: visible,
  enter: visible,
  idle: visible,
  opening: visible,
  reading: visible,
  leaving: { opacity: 0, transition: { duration: 0.6, delay: 0.85, ease: "easeInOut" } },
});

/** Champagne backdrop fades first so the hero shows through the turning page. */
export const backdropV = phases({
  hidden: visible,
  enter: visible,
  idle: visible,
  opening: visible,
  reading: visible,
  leaving: { opacity: 0, transition: { duration: 0.9, delay: 0.15, ease: "easeInOut" } },
});

/** The camera: rises in, zooms in as it opens, then dives through the page. */
const stageClosed = { opacity: 1, scale: 0.88, y: 0 };
const stageOpen = { opacity: 1, scale: 1, y: 0 };
export const stageV = phases({
  hidden: { opacity: 0, scale: 0.74, y: 48 },
  enter: { ...stageClosed, transition: { duration: 1.25, ease: LUXE } },
  idle: stageClosed,
  opening: { ...stageOpen, transition: { duration: 2.1, ease: BOOK } },
  reading: stageOpen,
  leaving: { opacity: 1, scale: 1.45, y: 0, transition: { duration: 1.45, ease: [0.7, 0, 0.25, 1] } },
});

const coverClosed = { rotateY: 0, opacity: 1 };
const coverOpen = { rotateY: -180, opacity: 0 };
export const coverV = phases({
  hidden: coverClosed,
  enter: coverClosed,
  idle: coverClosed,
  opening: {
    ...coverOpen,
    transition: {
      rotateY: { duration: 1.7, delay: 0.45, ease: BOOK },
      opacity: { duration: 0.45, delay: 1.7, ease: "easeOut" },
    },
  },
  reading: coverOpen,
  leaving: { ...coverOpen, transition: { duration: 0.6, ease: BOOK } },
});

const sealHalf = (dir: 1 | -1): Variants => {
  const whole = { x: 0, y: 0, rotate: 0, scale: 1, opacity: 1 };
  const broken = { x: 16 * dir, y: 16, rotate: 16 * dir, scale: 1, opacity: 0 };
  return phases({
    hidden: whole,
    enter: whole,
    idle: {
      ...whole,
      scale: [1, 1.06, 1],
      transition: { duration: 1.6, repeat: Infinity, ease: "easeInOut" },
    },
    opening: { ...broken, transition: { duration: 0.6, ease: [0.4, 0, 0.2, 1] } },
    reading: broken,
    leaving: { ...broken, transition: { duration: 0.3 } },
  });
};

export const sealLeftV = sealHalf(-1);
export const sealRightV = sealHalf(1);

/** Shadow the lifting cover casts across the page. */
const shadeOff = { opacity: 0 };
export const pageShadeV = phases({
  hidden: shadeOff,
  enter: shadeOff,
  idle: shadeOff,
  opening: {
    opacity: [0, 0.55, 0],
    transition: { duration: 1.7, delay: 0.45, times: [0, 0.4, 1], ease: "easeInOut" },
  },
  reading: shadeOff,
  leaving: shadeOff,
});

/** The invitation page turns like a book leaf to reveal the site. */
const pageFlat = { rotateY: 0, opacity: 1 };
export const pageV = phases({
  hidden: pageFlat,
  enter: pageFlat,
  idle: pageFlat,
  opening: pageFlat,
  reading: pageFlat,
  leaving: {
    rotateY: -172,
    opacity: 0,
    transition: {
      rotateY: { duration: 1.35, ease: BOOK },
      opacity: { duration: 0.4, delay: 0.9 },
    },
  },
});

/** Hardcover board under the page. */
export const boardV = phases({
  hidden: visible,
  enter: visible,
  idle: visible,
  opening: visible,
  reading: visible,
  leaving: { opacity: 0, transition: { duration: 0.5, delay: 0.55 } },
});

const itemHidden = { opacity: 0, y: 14 };
const itemShown = { opacity: 1, y: 0 };
export const pageItemV: Variants = {
  hidden: itemHidden,
  enter: itemHidden,
  idle: itemHidden,
  opening: (i: number) => ({
    ...itemShown,
    transition: { duration: 0.85, delay: 1.05 + i * 0.09, ease: LUXE },
  }),
  reading: itemShown,
  leaving: itemShown,
};

export const hintV = phases({
  hidden: { opacity: 0, y: 8 },
  enter: { opacity: 1, y: 0, transition: { delay: 0.8, duration: 0.6 } },
  idle: { opacity: [1, 0.4, 1], y: 0, transition: { duration: 1.8, repeat: Infinity } },
  opening: { opacity: 0, y: 0, transition: { duration: 0.25 } },
  reading: { opacity: 1, y: 0, transition: { delay: 0.4, duration: 0.5 } },
  leaving: { opacity: 0, y: 0, transition: { duration: 0.2 } },
});

const chromeOn = { opacity: 1 };
export const chromeV = phases({
  hidden: { opacity: 0 },
  enter: { ...chromeOn, transition: { delay: 0.6, duration: 0.6 } },
  idle: chromeOn,
  opening: chromeOn,
  reading: chromeOn,
  leaving: { opacity: 0, transition: { duration: 0.25 } },
});
