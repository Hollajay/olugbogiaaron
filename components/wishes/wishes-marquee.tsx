"use client";

import { useRef, type CSSProperties, type PointerEvent } from "react";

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
  const swipe = useRef<{
    id: number;
    startX: number;
    startTime: number;
    halfWidth: number;
    animation: Animation;
  } | null>(null);
  const dragged = useRef(false);

  if (wishes.length === 0) return null;

  // Pad short lists so a single "half" is always wider than the viewport.
  const half: Wish[] = [];
  while (half.length < Math.max(MIN_ITEMS_PER_HALF, wishes.length)) {
    half.push(...wishes);
  }
  const items = [...half, ...half];
  const duration = (half.length * CARD_PX) / SPEED_PX_PER_S;

  function startSwipe(event: PointerEvent<HTMLUListElement>) {
    if (!event.isPrimary || event.button !== 0) return;
    dragged.current = false;
    const track = event.currentTarget;
    const animation = track.getAnimations().find(
      (item) => item instanceof CSSAnimation && item.animationName === "marquee",
    );
    // Reduced motion uses the browser's native horizontal scrolling.
    if (!animation) return;

    (event.target as Element).setPointerCapture(event.pointerId);
    track.style.animationPlayState = "paused";
    swipe.current = {
      id: event.pointerId,
      startX: event.clientX,
      startTime: Number(animation.currentTime),
      halfWidth: track.getBoundingClientRect().width / 2,
      animation,
    };
  }

  function moveSwipe(event: PointerEvent<HTMLUListElement>) {
    const gesture = swipe.current;
    if (gesture?.id !== event.pointerId) return;
    const dx = event.clientX - gesture.startX;
    if (!dragged.current && Math.abs(dx) < 6) return;
    dragged.current = true;

    // Seek within one loop so dragging across either end stays seamless.
    const period = duration * 1000;
    const time = gesture.startTime + (reverse ? dx : -dx) * period / gesture.halfWidth;
    gesture.animation.currentTime = ((time % period) + period) % period;
  }

  function endSwipe(event: PointerEvent<HTMLUListElement>) {
    if (swipe.current?.id !== event.pointerId) return;
    swipe.current = null;
    event.currentTarget.style.animationPlayState = "";
  }

  return (
    <div className="group/row mask-fade-x overflow-hidden motion-reduce:overflow-x-auto">
      <ul
        onPointerDown={startSwipe}
        onPointerMove={moveSwipe}
        onPointerUp={endSwipe}
        onPointerCancel={endSwipe}
        onLostPointerCapture={endSwipe}
        onClickCapture={(event) => {
          if (dragged.current && event.detail > 0) event.stopPropagation();
        }}
        className={cn(
          "flex w-max touch-pan-y touch-pinch-zoom select-none motion-reduce:touch-auto gap-5 py-4 pr-5 group-hover/row:[animation-play-state:paused] group-focus-within/row:[animation-play-state:paused] motion-reduce:animate-none",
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
