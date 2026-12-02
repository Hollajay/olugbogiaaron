"use client";

import { useInView } from "motion/react";
import { useEffect, useRef } from "react";

/**
 * Counts from 0 to `to` once scrolled into view. Writes straight to the DOM
 * (no React re-render per frame). Server HTML shows the final value, so
 * crawlers and no-JS visitors still see the real number.
 */
export function CountUp({ to, duration = 1800 }: { to: number; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -15% 0px" });

  useEffect(() => {
    const el = ref.current;
    if (!el || !inView) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.textContent = String(to);
      return;
    }
    let frame = 0;
    const start = performance.now();
    const step = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 4);
      el.textContent = String(Math.round(eased * to));
      if (p < 1) frame = requestAnimationFrame(step);
    };
    el.textContent = "0";
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [inView, to, duration]);

  return (
    <span ref={ref} className="lining-nums tabular-nums">
      {to}
    </span>
  );
}
