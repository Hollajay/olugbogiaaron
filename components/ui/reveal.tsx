"use client";

import { m } from "motion/react";
import type { ReactNode } from "react";

interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  /** Vertical offset to rise from, in px. */
  y?: number;
  /** Horizontal offset to slide from, in px. */
  x?: number;
  scale?: number;
}

const EASE = [0.22, 1, 0.36, 1] as const;

/** Fades and rises its children into view once, when scrolled to. */
export function Reveal({
  children,
  className,
  delay = 0,
  y = 28,
  x = 0,
  scale = 1,
}: RevealProps) {
  return (
    <m.div
      data-reveal
      className={className}
      initial={{ opacity: 0, y, x, scale }}
      whileInView={{ opacity: 1, y: 0, x: 0, scale: 1 }}
      viewport={{ once: true, margin: "0px 0px -12% 0px" }}
      transition={{ duration: 0.95, delay, ease: EASE }}
    >
      {children}
    </m.div>
  );
}
