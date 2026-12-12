"use client";

import { m, useReducedMotion } from "motion/react";
import {
  type KeyboardEvent,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

import { Sprig } from "@/components/ui/sprig";
import { coupleNames } from "@/lib/site";

import { CoverBack, CoverFront } from "./book-cover";
import { markIntroSeen, readIntroSeen, setIntroAttr } from "./intro-state";
import {
  backdropV,
  boardV,
  chromeV,
  coverV,
  hintV,
  overlayV,
  pageShadeV,
  pageV,
  stageV,
  TIMING,
  type Phase,
} from "./intro-variants";
import { InvitationPage, PageBack } from "./invitation-page";

type IntroPhase = Phase | "gone";

const noopSubscribe = () => () => {};

/**
 * Opening sequence: a wine-and-coral book rises in, its wax seal cracks, the
 * cover swings open onto the invitation, and the page turns while the camera
 * zooms through it into the hero. Plays once per browser session.
 */
export function IntroBook() {
  // Server and hydration render say "not seen"; the boot script has already
  // hidden the overlay via CSS if it was, so there's no flash either way.
  const seen = useSyncExternalStore(noopSubscribe, readIntroSeen, () => false);
  const [phase, setPhase] = useState<IntroPhase>("enter");
  const reduceMotion = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);

  const active = !seen && phase !== "gone";

  // Keep <html data-intro> in sync. Re-applied here because React's dev
  // StrictMode remount resets attributes the boot script set on <html>.
  useLayoutEffect(() => {
    if (phase === "leaving" || phase === "gone") setIntroAttr("done");
    else setIntroAttr(readIntroSeen() ? "skip" : "playing");
  }, [phase]);

  // While the intro plays, the page behind it is inert and starts at the top.
  useLayoutEffect(() => {
    const site = document.getElementById("site");
    if (!active) {
      site?.removeAttribute("inert");
      return;
    }
    site?.setAttribute("inert", "");
    window.scrollTo(0, 0);
    rootRef.current?.focus({ preventScroll: true });
    return () => site?.removeAttribute("inert");
  }, [active]);

  // Auto-advance timers.
  useEffect(() => {
    if (!active) return;
    let delay: number | undefined;
    let next: IntroPhase | undefined;
    if (phase === "idle") {
      // Reduced motion: no 3D page turns — show the book briefly, then cross-fade in.
      delay = reduceMotion ? 1400 : TIMING.idleHold;
      next = reduceMotion ? "leaving" : "opening";
    } else if (phase === "reading") {
      delay = TIMING.readHold;
      next = "leaving";
    }
    if (delay === undefined || !next) return;
    const target = next;
    const timer = window.setTimeout(() => setPhase((p) => (p === phase ? target : p)), delay);
    return () => window.clearTimeout(timer);
  }, [phase, active, reduceMotion]);

  const finish = useCallback(() => {
    markIntroSeen();
    setPhase("gone");
  }, []);

  // Watchdog: if animations never complete (e.g. features failed to load),
  // never leave the visitor stuck behind the overlay.
  useEffect(() => {
    if (!active) return;
    const timer = window.setTimeout(finish, TIMING.watchdog);
    return () => window.clearTimeout(timer);
  }, [active, finish]);

  const advance = useCallback(() => {
    setPhase((p) => {
      if (p === "enter" || p === "idle") return "opening";
      if (p === "reading") return "leaving";
      return p;
    });
  }, []);

  const skip = useCallback(() => {
    setPhase((p) => (p === "gone" ? p : "leaving"));
  }, []);

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Escape") {
      event.preventDefault();
      skip();
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      advance();
    }
  };

  if (!active) return null;

  // `active` already excludes "gone", so TypeScript narrows this to Phase.
  const animate: Phase = phase;
  const hint = phase === "reading" ? "Tap to step inside" : "Tap the seal to open";

  return (
    <m.div
      id="intro"
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-label={`Anniversary invitation for ${coupleNames}`}
      tabIndex={-1}
      onKeyDown={onKeyDown}
      initial="hidden"
      animate={animate}
      variants={overlayV}
      onAnimationComplete={(definition) => {
        if (definition === "leaving") finish();
      }}
      className="fixed inset-0 z-100 flex touch-none flex-col items-center justify-center overflow-hidden outline-none select-none"
    >
      {/* Champagne lace backdrop with dried flowers and satin ribbon */}
      <m.div variants={backdropV} className="absolute inset-0" aria-hidden="true">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_45%,#fbf6ef_0%,#f1e5d5_48%,#ddc3a8_100%)]" />
        <div className="absolute inset-0 texture-lace opacity-70" />
        <Ribbon className="absolute bottom-[-6%] left-[-18%] w-[80%] max-w-180 rotate-8" />
        <Ribbon className="absolute right-[-22%] top-[-8%] w-[70%] max-w-160 rotate-188" />
        <Sprig className="absolute left-[-3%] top-[6%] w-[22vmin] rotate-24 text-rosegold-500/80 [--sprig-bloom:#fffaf3]" />
        <Sprig className="absolute right-[-2%] bottom-[4%] w-[26vmin] rotate-200 text-rosegold-500/80 [--sprig-bloom:#fffaf3]" />
        <Sprig className="absolute bottom-[10%] left-[4%] hidden w-[18vmin] -rotate-30 text-rosegold-500/70 sm:block [--sprig-bloom:#fffaf3]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_55%,rgb(70_30_23/0.18)_100%)]" />
      </m.div>

      {/* The book */}
      <m.div variants={stageV} className="relative will-change-transform" onAnimationComplete={(definition) => {
        if (definition === "enter") setPhase((p) => (p === "enter" ? "idle" : p));
      }}>
        <div
          role="button"
          tabIndex={0}
          aria-label={phase === "reading" ? "Continue to the website" : "Open the invitation"}
          onClick={advance}
          className="relative aspect-[0.68] w-[min(80vw,400px,calc(78svh*0.68))] cursor-pointer @container perspective-[2400px] focus-visible:outline-offset-8"
        >
          {/* Hardcover board under the page */}
          <m.div
            variants={boardV}
            className="absolute inset-0 rounded-l-[1cqw] rounded-r-[2.2cqw] bg-[linear-gradient(140deg,#4a1d16,#2a0f0b)] shadow-[0_50px_90px_-30px_rgb(34_13_10/0.7),0_22px_40px_-18px_rgb(34_13_10/0.55)]"
          />

          {/* Invitation leaf */}
          <m.div
            variants={pageV}
            className="absolute inset-y-[1.4%] left-[1%] right-[2%] origin-left preserve-3d will-change-transform"
          >
            <InvitationPage onContinue={advance} />
            <PageBack />
            <m.div
              variants={pageShadeV}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-r-[1.6cqw] bg-[linear-gradient(90deg,rgb(34_13_10/0.6),rgb(34_13_10/0.15)_60%,transparent)]"
            />
          </m.div>

          {/* Cover */}
          <m.div
            variants={coverV}
            onAnimationComplete={(definition) => {
              if (definition === "opening") setPhase((p) => (p === "opening" ? "reading" : p));
            }}
            className="absolute inset-0 origin-left preserve-3d will-change-transform"
          >
            <CoverFront />
            <CoverBack />
          </m.div>
        </div>
      </m.div>

      <m.p
        variants={hintV}
        aria-live="polite"
        className="relative mt-[3.5svh] font-caps text-[0.68rem] tracking-[0.42em] text-wine-700 uppercase"
      >
        {hint}
      </m.p>

      <m.button
        type="button"
        variants={chromeV}
        onClick={skip}
        className="absolute right-4 top-4 rounded-full border border-wine-800/20 bg-ivory-50/60 px-4 py-2 font-caps text-[0.62rem] tracking-[0.32em] text-wine-800 uppercase transition-colors hover:bg-ivory-50 sm:right-6 sm:top-6"
      >
        Skip
      </m.button>
    </m.div>
  );
}

/** Satin ribbon swoosh in wine, as in the reference flat-lay. */
function Ribbon({ className }: { className?: string }) {
  const id = `ribbon-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  return (
    <svg viewBox="0 0 600 260" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#2e100c" />
          <stop offset="30%" stopColor="#6b3124" />
          <stop offset="52%" stopColor="#8a4433" />
          <stop offset="70%" stopColor="#57261c" />
          <stop offset="100%" stopColor="#2e100c" />
        </linearGradient>
      </defs>
      <path
        d="M0 150C120 60 210 60 300 120S470 220 600 110L600 170C470 270 380 210 300 170S120 120 0 210Z"
        fill={`url(#${id})`}
        opacity="0.92"
      />
      <path
        d="M0 150C120 60 210 60 300 120S470 220 600 110"
        fill="none"
        stroke="#f2c9a8"
        strokeOpacity="0.25"
        strokeWidth="2"
      />
    </svg>
  );
}
