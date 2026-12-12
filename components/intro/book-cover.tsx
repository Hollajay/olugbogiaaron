import { m } from "motion/react";

import { CoralBeads } from "@/components/ui/coral-beads";
import { Sprig } from "@/components/ui/sprig";
import { WaxSeal } from "@/components/ui/wax-seal";
import { dates, formalName, monogram } from "@/lib/site";

import { sealLeftV, sealRightV } from "./intro-variants";

/**
 * Front of the book: wine-chocolate lace with rose-gold sequins, a coral bead
 * strand like the groom's necklace, a vellum band and a gold wax seal.
 * Sizes use container query units so it scales with the book.
 */
export function CoverFront() {
  return (
    <div className="absolute inset-0 overflow-hidden rounded-l-[1cqw] rounded-r-[2.2cqw] backface-hidden">
      {/* Velvet base + sequins + sheen */}
      <div className="absolute inset-0 bg-[linear-gradient(140deg,#62291f_0%,#471c16_45%,#2e100c_100%)]" />
      <div className="absolute inset-0 texture-sequin opacity-80" />
      <div className="absolute inset-0 bg-[linear-gradient(112deg,transparent_28%,rgb(255_226_196/0.11)_44%,transparent_58%)]" />

      {/* Envelope pocket: lighter lower panel with a diagonal edge */}
      <div className="absolute inset-0 bg-[linear-gradient(160deg,#6f3326_0%,#53221a_60%,#3a1611_100%)] [clip-path:polygon(0_68%,100%_34%,100%_100%,0_100%)]" />
      <div className="absolute inset-0 texture-sequin opacity-60 [clip-path:polygon(0_68%,100%_34%,100%_100%,0_100%)]" />

      {/* Spine shadow */}
      <div className="absolute inset-y-0 left-0 w-[9%] bg-[linear-gradient(90deg,rgb(20_6_4/0.55),transparent)]" />

      {/* Gold foil frame */}
      <div className="absolute inset-[4.5%] rounded-[1.2cqw] border border-gold-400/60" />
      <div className="absolute inset-[6.2%] rounded-[0.8cqw] border border-gold-400/25" />

      {/* Dried flowers */}
      <Sprig className="absolute left-[-4%] top-[3%] w-[34%] rotate-18 text-gold-300/80 [--sprig-bloom:#f5e8d6]" />
      <Sprig className="absolute left-[-6%] bottom-[2%] w-[30%] -rotate-28 text-gold-300/70 [--sprig-bloom:#f1e2cd]" />

      {/* Coral beads draped across */}
      <CoralBeads className="absolute right-0 top-[2%] w-[92%]" />

      {/* Vellum band along the pocket edge (edge runs 68% → 34%, ≈ 26.5° at this aspect) */}
      <div className="absolute left-[-25%] top-[45%] h-[12%] w-[150%] rotate-[-26.5deg] border-y border-ivory-50/35 bg-[linear-gradient(180deg,rgb(253_250_245/0.34),rgb(253_250_245/0.16))]" />

      {/* Title */}
      <div className="absolute inset-x-0 top-[13%] text-center">
        <p className="font-caps text-[3cqw] tracking-[0.5em] text-gold-200/90 uppercase">One Year</p>
        <p className="mt-[1cqw] font-script text-[8cqw] leading-none text-gold-200">of Forever</p>
      </div>

      <div className="absolute inset-x-0 bottom-[9%] text-center">
        <p className="font-script text-[7.5cqw] leading-none text-gold-200">Mr &amp; Mrs</p>
        <p className="mt-[1.6cqw] font-caps text-[5.5cqw] leading-none tracking-[0.08em] text-foil uppercase">
          {formalName}
        </p>
        <p className="mt-[2.6cqw] font-caps text-[2.6cqw] tracking-[0.42em] text-gold-200/80">
          {dates.weddingDots}
        </p>
      </div>

      {/* Wax seal, split down the middle so it can "crack" open */}
      <div className="absolute left-1/2 top-[51%] w-[30%] -translate-x-1/2 -translate-y-1/2">
        <div className="relative aspect-[120/124]">
          <m.div variants={sealLeftV} className="absolute inset-0 [clip-path:inset(0_50%_0_0)]">
            <WaxSeal monogram={monogram} className="h-full w-full" />
          </m.div>
          <m.div variants={sealRightV} className="absolute inset-0 [clip-path:inset(0_0_0_50%)]">
            <WaxSeal monogram={monogram} className="h-full w-full" />
          </m.div>
        </div>
      </div>
    </div>
  );
}

/** Inside of the cover, seen briefly as it swings open. */
export function CoverBack() {
  return (
    <div className="absolute inset-0 overflow-hidden rounded-l-[2.2cqw] rounded-r-[1cqw] bg-[linear-gradient(200deg,#f3e6d6,#e3cdb4)] backface-hidden transform-[rotateY(180deg)]">
      <div className="absolute inset-0 texture-lace opacity-80" />
      <div className="absolute inset-[5%] rounded-[1cqw] border border-rosegold-400/40" />
      <div className="absolute inset-0 grid place-items-center">
        <span className="font-script text-[16cqw] text-rosegold-400/60">{monogram}</span>
      </div>
    </div>
  );
}
