import { useId } from "react";

import { cn } from "@/lib/cn";

type BeadKind = "c" | "g" | "s";

/**
 * Coral-and-gold bead strand, modelled on the groom's coral necklace.
 * Positions are precomputed along an S-curve (x, y, angle°, kind) inside a
 * 300×360 box so server and client markup are identical.
 */
const STRAND_PATH = "M322 18C150 70 270 280 -24 350";
const BEADS: ReadonlyArray<readonly [number, number, number, BeadKind]> = [
  [312.9, 21, 160, "c"], [298, 27.1, 155, "c"], [287.1, 32.7, 150, "g"], [276.7, 39.2, 145, "c"],
  [264, 49.2, 138, "c"], [254.6, 58.4, 133, "s"], [246.1, 68.4, 128, "c"], [236.8, 81.8, 122, "c"],
  [230.7, 92.3, 119, "g"], [225.1, 103.1, 116, "c"], [218.4, 117.9, 113, "c"], [213.4, 130.1, 112, "s"],
  [208.5, 142.4, 111, "c"], [202.7, 157.5, 111, "c"], [198.2, 168.8, 112, "g"], [193.6, 180.1, 113, "c"],
  [187, 195, 115, "c"], [181.2, 206.9, 117, "s"], [174.9, 218.5, 120, "c"], [166.5, 232.3, 123, "c"],
  [159.6, 242.3, 126, "g"], [152.2, 252.1, 129, "c"], [141.6, 264.3, 133, "c"], [132.3, 273.6, 136, "s"],
  [122.5, 282.5, 140, "c"], [109.8, 292.6, 144, "c"], [99.8, 299.6, 146, "g"], [89.6, 306.1, 149, "c"],
  [75.5, 314, 152, "c"], [63.6, 320, 154, "s"], [51.7, 325.5, 157, "c"], [36.5, 331.6, 159, "c"],
  [25.2, 335.8, 161, "g"], [13.6, 339.6, 162, "c"], [-1.9, 344.3, 164, "c"], [-14.7, 347.7, 166, "s"],
];

export function CoralBeads({ className }: { className?: string }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const coral = `coral-${uid}`;
  const gold = `gold-${uid}`;

  return (
    <svg viewBox="0 0 300 360" className={cn("overflow-visible", className)} aria-hidden="true">
      <defs>
        <linearGradient id={coral} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f6b08e" />
          <stop offset="45%" stopColor="#e0683f" />
          <stop offset="100%" stopColor="#a3401f" />
        </linearGradient>
        <radialGradient id={gold} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#fff1c4" />
          <stop offset="55%" stopColor="#d1a85e" />
          <stop offset="100%" stopColor="#7d5a24" />
        </radialGradient>
      </defs>

      {/* Thread + soft shadow */}
      <path d={STRAND_PATH} fill="none" stroke="#1a0805" strokeOpacity="0.35" strokeWidth="7" transform="translate(2 5)" />
      <path d={STRAND_PATH} fill="none" stroke="#e2c27f" strokeOpacity="0.6" strokeWidth="0.8" />

      {BEADS.map(([x, y, angle, kind], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${angle})`}>
          {kind === "c" && (
            <>
              <rect x="-7.5" y="-5" width="15" height="10" rx="4.6" fill={`url(#${coral})`} />
              <rect x="-5" y="-3.6" width="7" height="2" rx="1" fill="#fff" fillOpacity="0.35" />
            </>
          )}
          {kind === "g" && <circle r="3.6" fill={`url(#${gold})`} />}
          {kind === "s" && (
            <>
              <rect x="-4.5" y="-4.2" width="9" height="8.4" rx="2" fill={`url(#${gold})`} />
              <path d="M-1.5 -4.2v8.4M1.5 -4.2v8.4" stroke="#7d5a24" strokeOpacity="0.6" strokeWidth="0.6" />
            </>
          )}
        </g>
      ))}
    </svg>
  );
}
