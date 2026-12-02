import { cn } from "@/lib/cn";

/**
 * Dried baby's-breath sprig, as in the reference flat-lay.
 * Colour via CSS: stems use `currentColor`, blossoms use `--sprig-bloom`.
 */
const STEMS = [
  "M60 218C61 176 54 128 49 84C46 56 47 34 52 12",
  "M58 170C70 160 84 150 94 132",
  "M56 146C42 138 31 126 24 108",
  "M52 112C64 104 74 92 80 76",
  "M50 92C40 84 33 72 30 56",
  "M49 64C56 56 62 46 64 34",
  "M57 190C46 184 38 176 33 164",
  "M94 132C98 126 104 122 108 116",
  "M24 108C18 104 14 98 12 90",
  "M80 76C86 72 90 66 92 56",
  "M58 160C64 156 68 152 70 150",
  "M54 136C48 134 43 131 40 128",
];

const CLUSTERS: ReadonlyArray<readonly [number, number, number]> = [
  [94, 132, 1], [108, 116, 0.8], [24, 108, 1], [12, 90, 0.75], [80, 76, 1], [92, 56, 0.8],
  [30, 56, 1], [64, 34, 0.9], [52, 12, 1], [33, 164, 0.85], [70, 150, 0.6], [40, 128, 0.6],
];

const FLORETS: ReadonlyArray<readonly [number, number]> = [
  [0, 0], [5, -3], [-4.5, -3.5], [3, 4.5], [-4, 3.5], [7.5, 1.5], [-1, -7],
];

export function Sprig({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 220" className={cn("overflow-visible", className)} aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round">
        {STEMS.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
      <g fill="var(--sprig-bloom, #fbf4ea)" stroke="currentColor" strokeOpacity="0.45" strokeWidth="0.5">
        {CLUSTERS.map(([cx, cy, s]) =>
          FLORETS.map(([dx, dy]) => (
            <circle key={`${cx}-${cy}-${dx}-${dy}`} cx={cx + dx * s} cy={cy + dy * s} r={2.5 * s} />
          )),
        )}
      </g>
    </svg>
  );
}
