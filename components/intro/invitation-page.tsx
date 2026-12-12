import { m } from "motion/react";
import type { ReactNode } from "react";

import { Ornament, VerticalRule } from "@/components/ui/ornament";
import { Sprig } from "@/components/ui/sprig";
import { dates, formalName, site } from "@/lib/site";

import { pageItemV } from "./intro-variants";

function Item({ i, children, className }: { i: number; children: ReactNode; className?: string }) {
  return (
    <m.div variants={pageItemV} custom={i} className={className}>
      {children}
    </m.div>
  );
}

/** The champagne invitation card revealed when the cover opens. */
export function InvitationPage({ onContinue }: { onContinue: () => void }) {
  return (
    <div className="absolute inset-0 overflow-hidden rounded-r-[1.6cqw] bg-[linear-gradient(170deg,#fbf6ef_0%,#f4eadc_55%,#ecdcc7_100%)] backface-hidden">
      <div className="absolute inset-0 texture-lace opacity-60" />

      {/* Faded date numerals, as on the reference card */}
      <div
        aria-hidden="true"
        className="absolute right-[5%] top-[4%] text-right font-display text-[27cqw] leading-[0.82] font-light text-rosegold-300/35 lining-nums select-none"
      >
        <div>{dates.wedding.day}</div>
        <div>{dates.wedding.month}</div>
        <div>{dates.wedding.year.slice(2)}</div>
      </div>

      <VerticalRule className="absolute bottom-[12%] right-[6%] h-[48%] text-gold-500/70" />
      <Sprig className="absolute bottom-[-3%] right-[-4%] w-[34%] -rotate-12 text-rosegold-500/80 [--sprig-bloom:#fffaf3]" />

      <div className="absolute inset-y-[7%] left-[7%] right-[15%] flex flex-col items-center justify-center text-center text-wine-800">
        <Item i={0}>
          <p className="font-caps text-[2.5cqw] tracking-[0.28em] text-wine-600 uppercase">
            Together with their families
          </p>
        </Item>

        <Item i={1} className="mt-[4cqw]">
          {site.wife ? (
            <>
              <p className="font-display text-[11cqw] leading-none font-medium tracking-[0.04em] uppercase">
                {site.husband}
              </p>
              <p className="my-[1cqw] font-display text-[6.5cqw] leading-none text-coral-600 italic">and</p>
              <p className="font-display text-[11cqw] leading-none font-medium tracking-[0.04em] uppercase">
                {site.wife}
              </p>
            </>
          ) : (
            <>
              <p className="font-script text-[9cqw] leading-none text-coral-600">Mr &amp; Mrs</p>
              <p className="mt-[1.5cqw] font-display text-[7cqw] leading-none font-medium tracking-wider uppercase">
                {formalName}
              </p>
            </>
          )}
        </Item>

        <Item i={2} className="mt-[4cqw]">
          <p className="font-caps text-[2.4cqw] leading-relaxed tracking-[0.24em] text-wine-600 uppercase">
            invite you to celebrate
            <br />
            their first anniversary
          </p>
        </Item>

        <Item i={3} className="mt-[4.5cqw]">
          <p className="font-caps text-[3cqw] tracking-[0.36em] uppercase">{dates.monthName}</p>
          <p className="font-display text-[15cqw] leading-[0.95] font-medium lining-nums">{dates.wedding.day}</p>
          <p className="mt-[1cqw] font-caps text-[2.6cqw] tracking-[0.3em]">
            {dates.wedding.year} — {dates.anniversary.year}
          </p>
        </Item>

        <Item i={4} className="mt-[4cqw]">
          <Ornament className="h-[2.4cqw] w-[34cqw]" />
        </Item>

        <Item i={5} className="mt-[3cqw]">
          <p className="font-caps text-[2.3cqw] tracking-[0.24em] text-wine-600 uppercase">
            One year of love, grace &amp; forever
          </p>
        </Item>

        <Item i={6} className="mt-[5cqw]">
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              onContinue();
            }}
            className="inline-flex items-center gap-[1.6cqw] rounded-full bg-wine-800 px-[6cqw] py-[2.4cqw] font-caps text-[2.7cqw] tracking-[0.28em] text-ivory-50 uppercase shadow-[0_10px_24px_-10px_rgb(54_22_18/0.7)] transition-colors hover:bg-wine-700"
          >
            Step inside <span aria-hidden="true">›</span>
          </button>
        </Item>
      </div>
    </div>
  );
}

/** Back of the leaf, visible as the page turns. */
export function PageBack() {
  return (
    <div className="absolute inset-0 overflow-hidden rounded-l-[1.6cqw] bg-[linear-gradient(190deg,#f6ede1,#e7d4bd)] backface-hidden transform-[rotateY(180deg)]">
      <div className="absolute inset-0 texture-lace opacity-50" />
    </div>
  );
}
