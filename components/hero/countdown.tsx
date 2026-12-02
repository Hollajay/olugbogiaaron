"use client";

import { useNow } from "@/lib/hooks/use-now";
import { cn } from "@/lib/cn";
import { site } from "@/lib/site";

const DAY = 86_400_000;
const WEDDING = Date.parse(site.weddingDate);
const ANNIVERSARY = Date.parse(site.anniversaryDate);

const pad = (n: number) => String(n).padStart(2, "0");

function split(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return {
    days: Math.floor(s / 86400),
    hours: Math.floor((s % 86400) / 3600),
    minutes: Math.floor((s % 3600) / 60),
    seconds: s % 60,
  };
}

/**
 * Before the anniversary: a live countdown. On the day: a celebration line.
 * After: how long they've been married. Renders a stable skeleton until the
 * client clock is available, so there's no hydration mismatch or layout shift.
 */
export function Countdown({ className }: { className?: string }) {
  const now = useNow(1000);

  const isDay = now !== null && now >= ANNIVERSARY && now < ANNIVERSARY + DAY;
  const isAfter = now !== null && now >= ANNIVERSARY + DAY;

  const label = isDay
    ? "Happy first anniversary"
    : isAfter
      ? "Married for"
      : "Our first anniversary in";

  const t = split(now === null ? 0 : isAfter ? now - WEDDING : ANNIVERSARY - now);

  const units = isAfter
    ? [{ value: String(t.days), label: t.days === 1 ? "Day" : "Days" }]
    : [
        { value: pad(t.days), label: "Days" },
        { value: pad(t.hours), label: "Hours" },
        { value: pad(t.minutes), label: "Mins" },
        { value: pad(t.seconds), label: "Secs" },
      ];

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <p className="font-caps text-[0.66rem] tracking-[0.38em] uppercase opacity-80">{label}</p>
      {isDay ? (
        <p className="font-script text-4xl text-coral-300 lg:text-coral-600">Cheers to one year!</p>
      ) : (
        <div
          className="flex gap-2.5 sm:gap-3"
          role="timer"
          aria-live="off"
          aria-label={now === null ? label : `${label} ${t.days} days, ${t.hours} hours, ${t.minutes} minutes`}
        >
          {units.map((u) => (
            <div
              key={u.label}
              className="flex min-w-16 flex-col items-center rounded-2xl border border-ivory-50/25 bg-ivory-50/10 px-3 py-2.5 backdrop-blur-sm lg:border-wine-800/15 lg:bg-ivory-50/70 lg:backdrop-blur-none"
            >
              <span className="font-display text-3xl leading-none font-medium lining-nums tabular-nums">
                {now === null ? "––" : u.value}
              </span>
              <span className="mt-1.5 font-caps text-[0.55rem] tracking-[0.3em] uppercase opacity-70">
                {u.label}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
