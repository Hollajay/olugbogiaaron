import { useId } from "react";

import { cn } from "@/lib/cn";

// Precomputed wavy wax outline: 18 quadratic lobes around (60,60), radius 52 ± 3.
const SEAL_PATH =
  "M51.1 8.1Q60 5 68.7 8.5Q77.4 12.1 86.2 15.2Q95 18.3 100.2 26Q105.5 33.8 107.6 42.5Q109.7 51.2 111.5 60.3Q113.2 69.4 109.5 77.9Q105.9 86.5 99.5 93Q93.1 99.5 86 105.6Q78.8 111.7 69.4 111.1Q60 110.5 50.9 110.2Q41.9 109.8 33.4 105.8Q25 101.7 20.4 93.6Q15.8 85.5 12.1 77.3Q8.3 69.1 7.6 59.9Q6.8 50.6 11.8 42.8Q16.7 35 21.2 27Q25.6 19 33.9 15.1Q42.2 11.1 51.1 8.1Z";

interface WaxSealProps {
  monogram: string;
  className?: string;
}

/** Gold wax seal with an embossed monogram. */
export function WaxSeal({ monogram, className }: WaxSealProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const wax = `wax-${uid}`;
  const rim = `rim-${uid}`;
  const shade = `shade-${uid}`;
  const letters = monogram.split("");
  const fontSize = letters.length > 1 ? 30 : 44;

  return (
    <svg viewBox="0 0 120 124" className={cn("overflow-visible", className)} aria-hidden="true">
      <defs>
        <radialGradient id={wax} cx="38%" cy="32%" r="75%">
          <stop offset="0%" stopColor="#f7e6b4" />
          <stop offset="38%" stopColor="#d9b36a" />
          <stop offset="72%" stopColor="#b3873f" />
          <stop offset="100%" stopColor="#7d5a24" />
        </radialGradient>
        <linearGradient id={rim} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fff3cf" stopOpacity="0.9" />
          <stop offset="50%" stopColor="#b98d45" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#5e4318" stopOpacity="0.8" />
        </linearGradient>
        <radialGradient id={shade} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#1a0805" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#1a0805" stopOpacity="0" />
        </radialGradient>
      </defs>

      <ellipse cx="62" cy="68" rx="58" ry="54" fill={`url(#${shade})`} />
      <path d={SEAL_PATH} fill={`url(#${wax})`} />
      <path d={SEAL_PATH} fill="none" stroke={`url(#${rim})`} strokeWidth="1.4" />

      {/* Pressed inner disc */}
      <circle cx="60" cy="59" r="37" fill="#b98d45" opacity="0.35" />
      <circle cx="60" cy="59" r="37" fill="none" stroke="#6d4e1c" strokeOpacity="0.55" strokeWidth="1.2" />
      <circle cx="60" cy="60" r="37" fill="none" stroke="#fff1c9" strokeOpacity="0.55" strokeWidth="0.8" />
      {/* Beaded ring */}
      <circle
        cx="60"
        cy="59"
        r="44"
        fill="none"
        stroke="#7d5a24"
        strokeOpacity="0.6"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeDasharray="0.1 5.6"
      />

      {/* Embossed monogram: highlight, then shadow-colored face */}
      <g
        fontFamily="var(--font-display)"
        fontSize={fontSize}
        fontWeight={600}
        textAnchor="middle"
        dominantBaseline="central"
        letterSpacing={letters.length > 1 ? 2 : 0}
      >
        <text x="60" y="61" fill="#fff4d2" fillOpacity="0.75">
          {monogram}
        </text>
        <text x="60" y="59.6" fill="#6d4e1c">
          {monogram}
        </text>
      </g>
    </svg>
  );
}
