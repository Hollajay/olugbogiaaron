import { cn } from "@/lib/cn";

/** Hairline — diamond — hairline divider, like the reference invitation. */
export function Ornament({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 160 12"
      className={cn("h-3 w-40 text-gold-500", className)}
      aria-hidden="true"
    >
      <path d="M0 6h66M94 6h66" stroke="currentColor" strokeWidth="0.75" />
      <path d="M80 1l5 5-5 5-5-5z" fill="currentColor" />
      <circle cx="70" cy="6" r="1.2" fill="currentColor" />
      <circle cx="90" cy="6" r="1.2" fill="currentColor" />
    </svg>
  );
}

/** Tiny vertical hairline with a diamond, used as a side accent. */
export function VerticalRule({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 12 200"
      preserveAspectRatio="none"
      className={cn("w-3 text-gold-500", className)}
      aria-hidden="true"
    >
      <path d="M6 0v92M6 108v92" stroke="currentColor" strokeWidth="0.75" vectorEffect="non-scaling-stroke" />
      <path d="M6 94l4 6-4 6-4-6z" fill="currentColor" />
    </svg>
  );
}
