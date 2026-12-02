import { type ReactNode, useId } from "react";

import { cn } from "@/lib/cn";

interface RotatingBadgeProps {
  text: string;
  center?: ReactNode;
  className?: string;
}

/** Circular text badge that turns slowly — a nod to the "Iyawo Aaron" hand fan. */
export function RotatingBadge({ text, center, className }: RotatingBadgeProps) {
  const pathId = `badge-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  return (
    <div className={cn("relative grid aspect-square place-items-center", className)} aria-hidden="true">
      <svg viewBox="0 0 200 200" className="absolute inset-0 h-full w-full animate-spin-slow motion-reduce:animate-none">
        <defs>
          <path id={pathId} d="M100 100m-78 0a78 78 0 1 1 156 0a78 78 0 1 1-156 0" />
        </defs>
        <text className="fill-current font-caps" fontSize="15" letterSpacing="5.2">
          <textPath href={`#${pathId}`}>{text}</textPath>
        </text>
      </svg>
      {center && <span className="font-script text-[2.4em] leading-none">{center}</span>}
    </div>
  );
}
