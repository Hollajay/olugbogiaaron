import Image from "next/image";
import type { CSSProperties } from "react";

import { RotatingBadge } from "@/components/ui/rotating-badge";
import { Sprig } from "@/components/ui/sprig";
import { featured } from "@/lib/photos";
import { coupleNames, dates, formalName, monogram, site } from "@/lib/site";

import { Countdown } from "./countdown";

/** Staggers the CSS entrance that starts when the intro hands over. */
const delay = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

export function Hero() {
  return (
    <section
      id="home"
      aria-labelledby="hero-title"
      className="relative isolate min-h-svh overflow-hidden bg-wine-950 lg:bg-ivory-100"
    >
      {/* Desktop backdrop */}
      <div aria-hidden="true" className="absolute inset-0 -z-10 hidden lg:block">
        <div className="absolute inset-0 texture-lace opacity-60" />
        <div className="absolute -left-48 top-1/4 size-152 rounded-full bg-coral-300/25 blur-3xl" />
        <div className="absolute -right-40 bottom-0 size-120 rounded-full bg-rosegold-200/50 blur-3xl" />
        <Sprig className="absolute bottom-6 left-[44%] w-40 -rotate-12 text-rosegold-500/70 [--sprig-bloom:#fffaf3]" />
      </div>

      <div className="mx-auto grid min-h-svh max-w-7xl lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:gap-10 lg:px-12">
        {/* ── Portrait ─────────────────────────────────────────────── */}
        <div className="absolute inset-0 lg:relative lg:inset-auto lg:order-2 lg:flex lg:justify-center lg:py-24">
          <div className="relative h-full w-full lg:aspect-3/4 lg:h-[min(76svh,760px)] lg:w-auto">
            <div
              aria-hidden="true"
              className="hero-rise absolute -inset-4 hidden rounded-t-full rounded-b-[2.25rem] border border-gold-500/50 lg:block"
              style={delay(500)}
            />
            <div className="relative h-full w-full overflow-hidden lg:rounded-t-full lg:rounded-b-4xl lg:shadow-[0_40px_80px_-30px_rgb(54_22_18/0.55)]">
              <div className="hero-zoom absolute inset-0 will-change-transform">
                <Image
                  src={featured.hero}
                  alt={`${coupleNames} on their wedding day, on a golden staircase`}
                  fill
                  preload
                  quality={85}
                  placeholder="blur"
                  sizes="(min-width: 1024px) 40vw, 100vw"
                  className="object-cover object-[50%_20%]"
                />
              </div>
              {/* Mobile legibility gradient */}
              <div className="absolute inset-0 bg-[linear-gradient(180deg,rgb(34_13_10/0.45)_0%,transparent_18%,rgb(34_13_10/0.3)_30%,rgb(34_13_10/0.8)_48%,rgb(34_13_10/0.96)_100%)] lg:hidden" />
            </div>

            {/* Traditional-day accent */}
            <div
              className="hero-rise absolute -bottom-8 -left-20 hidden size-44 overflow-hidden rounded-full border-[5px] border-ivory-50 shadow-[0_20px_40px_-16px_rgb(54_22_18/0.6)] lg:block xl:size-52"
              style={delay(1000)}
            >
              <Image
                src={featured.heroAccent}
                alt="The couple in traditional attire"
                fill
                sizes="208px"
                className="object-cover object-[50%_28%]"
              />
            </div>

            <div className="hero-rise absolute -right-10 -top-6 hidden text-wine-800 lg:block" style={delay(1150)}>
              <RotatingBadge
                text="IYAWO AARON • ONE YEAR • FOREVER • "
                center={monogram}
                className="size-32 rounded-full bg-ivory-50/80 text-[0.95rem] shadow-[0_14px_30px_-18px_rgb(54_22_18/0.6)] backdrop-blur"
              />
            </div>
          </div>
        </div>

        {/* ── Words ────────────────────────────────────────────────── */}
        <div className="relative z-10 flex min-h-svh flex-col justify-end px-6 pt-28 pb-14 text-ivory-50 sm:px-10 lg:order-1 lg:min-h-0 lg:justify-center lg:p-0 lg:text-wine-900">
          <p
            className="hero-rise font-caps text-[0.68rem] tracking-[0.46em] text-gold-200 uppercase lg:text-coral-600"
            style={delay(150)}
          >
            One year of forever
          </p>

          <p
            className="hero-rise mt-5 font-script text-[clamp(2.4rem,9vw,3.75rem)] leading-none text-gold-200 lg:text-coral-600"
            style={delay(300)}
          >
            Mr &amp; Mrs
          </p>
          <h1
            id="hero-title"
            className="hero-rise font-display text-[clamp(1.5rem,8.5vw,5rem)] leading-[0.95] font-medium tracking-[0.02em] uppercase"
            style={delay(420)}
          >
            {formalName}
          </h1>

          {site.wife && (
            <p className="hero-rise mt-3 font-display text-2xl italic opacity-90" style={delay(520)}>
              {site.husband} &amp; {site.wife}
            </p>
          )}

          <p
            className="hero-rise mt-6 max-w-md text-lg leading-relaxed text-pretty text-ivory-100/90 lg:text-xl lg:text-wine-700/90"
            style={delay(600)}
          >
            We got married on {dates.weddingLong}. A year later, we’re looking back at the day
            and the people who made it special. Thanks for celebrating with us.
          </p>

          <div className="hero-rise mt-8" style={delay(760)}>
            <Countdown />
          </div>

          <div className="hero-rise mt-9 flex flex-wrap gap-3" style={delay(900)}>
            <a
              href="#wishes"
              className="inline-flex items-center gap-2 rounded-full bg-coral-500 px-7 py-3.5 font-caps text-[0.68rem] tracking-[0.28em] text-ivory-50 uppercase shadow-[0_14px_30px_-14px_rgb(194_83_46/0.9)] transition-[background-color,translate] duration-300 hover:-translate-y-0.5 hover:bg-coral-600 lg:bg-wine-800 lg:shadow-[0_14px_30px_-14px_rgb(54_22_18/0.8)] lg:hover:bg-wine-700"
            >
              Leave a wish <span aria-hidden="true">›</span>
            </a>
            <a
              href="#gallery"
              className="inline-flex items-center gap-2 rounded-full px-7 py-3.5 font-caps text-[0.68rem] tracking-[0.28em] uppercase ring-1 ring-ivory-50/50 transition-colors duration-300 hover:bg-ivory-50/10 lg:ring-wine-800/30 lg:hover:bg-wine-800/5"
            >
              View gallery
            </a>
          </div>
        </div>
      </div>

      {/* Scroll cue */}
      <a
        href="#story"
        aria-label="Scroll to our story"
        className="hero-rise absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-wine-700 lg:flex"
        style={delay(1300)}
      >
        <span className="font-caps text-[0.55rem] tracking-[0.4em] uppercase">Scroll</span>
        <span className="relative h-10 w-px overflow-hidden bg-wine-800/15">
          <span className="absolute inset-x-0 top-0 h-1/2 animate-scroll-cue bg-coral-500" />
        </span>
      </a>
    </section>
  );
}
