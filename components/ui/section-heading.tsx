import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

import { Ornament } from "./ornament";
import { Reveal } from "./reveal";

interface SectionHeadingProps {
  eyebrow: string;
  title: ReactNode;
  description?: ReactNode;
  tone?: "light" | "dark";
  className?: string;
  id?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  tone = "light",
  className,
  id,
}: SectionHeadingProps) {
  const dark = tone === "dark";
  return (
    <Reveal className={cn("mx-auto max-w-2xl text-center", className)}>
      <p
        className={cn(
          "font-caps text-[0.7rem] tracking-[0.42em] uppercase",
          dark ? "text-gold-300" : "text-coral-600",
        )}
      >
        {eyebrow}
      </p>
      <h2
        id={id}
        className={cn(
          "mt-4 font-display text-[clamp(2.4rem,6vw,4.25rem)] leading-[1.02] font-medium tracking-tight text-balance",
          dark ? "text-ivory-50" : "text-wine-900",
        )}
      >
        {title}
      </h2>
      <Ornament className={cn("mx-auto mt-6", dark ? "text-gold-400" : "text-gold-500")} />
      {description && (
        <p
          className={cn(
            "mx-auto mt-6 max-w-xl text-lg leading-relaxed text-pretty",
            dark ? "text-ivory-200/85" : "text-wine-700/85",
          )}
        >
          {description}
        </p>
      )}
    </Reveal>
  );
}
