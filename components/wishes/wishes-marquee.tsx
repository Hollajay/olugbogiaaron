"use client";

import type { CSSProperties } from "react";

import { cn } from "@/lib/cn";
import type { Wish } from "@/lib/types";

import { WishCard } from "./wish-card";

/** Pixels per second the wall drifts. Duration scales with content length. */
const SPEED_PX_PER_S = 38;
const CARD_PX = 380;
const MIN_ITEMS_PER_HALF = 6;

interface MarqueeRowProps {
  wishes: Wish[];
  reverse?: boolean;
  onSelect: (wish: Wish) => void;
}

/**
 * Seamless CSS marquee: the list is rendered twice and translated by -50%.
 * Pure compositor animation — no JS per frame. Pauses on hover / focus.
 * With reduced motion it becomes a plain horizontal scroller.
 */
export function MarqueeRow({ wishes, reverse, onSelect }: MarqueeRowProps) {
  if (wishes.length === 0) return null;

  // Pad short lists so a single "half" is always wider than the viewport.
  const half: Wish[] = [];
  while (half.length < Math.max(MIN_ITEMS_PER_HALF, wishes.length)) {
    half.push(...wishes);
  }
  const items = [...half, ...half];
  const duration = (half.length * CARD_PX) / SPEED_PX_PER_S;

  return (
    <div className="group/row mask-fade-x overflow-hidden motion-reduce:overflow-x-auto">
      <ul
        className={cn(
          "flex w-max gap-5 py-4 pr-5 group-hover/row:[animation-play-state:paused] group-focus-within/row:[animation-play-state:paused] motion-reduce:animate-none",
          reverse ? "animate-marquee-reverse" : "animate-marquee",
        )}
        style={{ "--marquee-duration": `${duration}s` } as CSSProperties}
      >
        {items.map((wish, i) => {
          const decorative = i >= wishes.length;
          return (
            <li key={`${wish.id}-${i}`} aria-hidden={decorative || undefined} className="flex">
              <WishCard wish={wish} onSelect={onSelect} decorative={decorative} />
            </li>
          );
        })}
      </ul>
    </div>
  );
}
