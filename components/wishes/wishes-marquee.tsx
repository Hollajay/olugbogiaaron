"use client";

import { useEffect, useRef, type CSSProperties, type PointerEvent } from "react";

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
 * CSS handles idle motion. A flick seeks through the same loop as it slows.
 * With reduced motion it becomes a plain horizontal scroller.
 */
export function MarqueeRow({ wishes, reverse, onSelect }: MarqueeRowProps) {
  const swipe = useRef<{
    id: number;
    startX: number;
    startY: number;
    lastX: number;
    lastTime: number;
    velocity: number;
    startTime: number;
    halfWidth: number;
    animation: Animation;
  } | null>(null);
  const dragged = useRef(false);
  const trackRef = useRef<HTMLUListElement>(null);
  const frame = useRef(0);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  if (wishes.length === 0) return null;

  // Pad short lists so a single "half" is always wider than the viewport.
  const half: Wish[] = [];
  while (half.length < Math.max(MIN_ITEMS_PER_HALF, wishes.length)) {
    half.push(...wishes);
  }
  const items = [...half, ...half];
  const duration = (half.length * CARD_PX) / SPEED_PX_PER_S;

  function startSwipe(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0) return;
    dragged.current = false;
    const track = trackRef.current;
    if (!track) return;
    cancelAnimationFrame(frame.current);
    const animation = track.getAnimations().find(
      (item) => item instanceof CSSAnimation && item.animationName === "marquee",
    );
    // Reduced motion uses the browser's native horizontal scrolling.
    if (!animation) return;

    if (event.pointerType === "mouse") event.preventDefault();
    track.style.animationPlayState = "paused";
    swipe.current = {
      id: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      lastX: event.clientX,
      lastTime: event.timeStamp,
      velocity: 0,
      startTime: Number(animation.currentTime),
      halfWidth: track.getBoundingClientRect().width / 2,
      animation,
    };
  }

  function moveSwipe(event: PointerEvent<HTMLDivElement>) {
    const gesture = swipe.current;
    if (gesture?.id !== event.pointerId) return;
    const dx = event.clientX - gesture.startX;
    if (!dragged.current) {
      if (Math.abs(dx) < 6 || Math.abs(dx) <= Math.abs(event.clientY - gesture.startY)) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      dragged.current = true;
    }

    const elapsed = event.timeStamp - gesture.lastTime;
    if (elapsed > 0) {
      const speed = (event.clientX - gesture.lastX) / elapsed;
      const weight = 1 - Math.exp(-elapsed / 32);
      gesture.velocity += (speed - gesture.velocity) * weight;
      gesture.lastX = event.clientX;
      gesture.lastTime = event.timeStamp;
    }
    seek(gesture, dx);
  }

  function seek(gesture: NonNullable<typeof swipe.current>, dx: number) {
    const period = duration * 1000;
    const time = gesture.startTime + (reverse ? dx : -dx) * period / gesture.halfWidth;
    gesture.animation.currentTime = ((time % period) + period) % period;
  }

  function endSwipe(event: PointerEvent<HTMLDivElement>) {
    // Touch capture transfers from the tapped card to the stationary row.
    if (event.type === "lostpointercapture" && event.target !== event.currentTarget) return;
    const gesture = swipe.current;
    const track = trackRef.current;
    if (gesture?.id !== event.pointerId || !track) return;
    swipe.current = null;
    const speed = Math.max(-3, Math.min(3, gesture.velocity));
    if (event.type !== "pointerup" || !dragged.current ||
        event.timeStamp - gesture.lastTime > 80 || Math.abs(speed) < 0.12) {
      track.style.animationPlayState = "";
      return;
    }

    // Ease out from the release velocity, independent of display refresh rate.
    const start = performance.now();
    const offset = gesture.lastX - gesture.startX;
    const distance = speed * 360;
    const coast = (now: number) => {
      const progress = Math.min(1, Math.max(0, now - start) / 1080);
      seek(gesture, offset + distance * (1 - (1 - progress) ** 3));
      if (progress < 1) frame.current = requestAnimationFrame(coast);
      else track.style.animationPlayState = "";
    };
    frame.current = requestAnimationFrame(coast);
  }

  return (
    <div
      className="group/row mask-fade-x touch-pan-y touch-pinch-zoom overflow-clip motion-reduce:touch-auto motion-reduce:overflow-x-auto"
      onPointerDown={startSwipe}
      onPointerMove={moveSwipe}
      onPointerUp={endSwipe}
      onPointerCancel={endSwipe}
      onLostPointerCapture={endSwipe}
      onClickCapture={(event) => {
        if (dragged.current && event.detail > 0) event.stopPropagation();
      }}
    >
      <ul
        ref={trackRef}
        className={cn(
          "flex w-max select-none gap-5 py-4 pr-5 group-hover/row:[animation-play-state:paused] group-focus-within/row:[animation-play-state:paused] motion-reduce:animate-none",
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
