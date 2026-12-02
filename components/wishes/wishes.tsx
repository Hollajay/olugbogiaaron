import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { Sprig } from "@/components/ui/sprig";

import { WishForm } from "./wish-form";
import { WishesWall } from "./wishes-wall";

export function Wishes() {
  return (
    <section
      id="wishes"
      aria-labelledby="wishes-title"
      className="relative overflow-hidden bg-wine-900 py-28 text-ivory-50 sm:py-36"
    >
      <div aria-hidden="true" className="absolute inset-0 texture-sequin opacity-60" />
      <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(ellipse_at_20%_0%,rgb(221_106_66/0.22),transparent_55%),radial-gradient(ellipse_at_90%_100%,rgb(209_168_94/0.14),transparent_50%)]" />

      <div className="relative mx-auto max-w-6xl px-5 sm:px-10">
        <div className="grid items-center gap-14 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
          <div className="text-center lg:text-left">
            <SectionHeading
              id="wishes-title"
              tone="dark"
              eyebrow="Wishes"
              title={
                <>
                  Words that <span className="italic text-coral-300">warm</span> our home
                </>
              }
              description="Your prayers, blessings and kind words carried us through our first year. Leave one for the next — we read every single one."
              className="lg:mx-0 lg:text-left lg:[&_svg]:mx-0"
            />
            <Reveal delay={0.2} className="relative mx-auto mt-10 hidden w-fit lg:mx-0 lg:block">
              <Sprig className="w-28 -rotate-12 text-gold-300/70 [--sprig-bloom:#f5e8d6]" />
            </Reveal>
          </div>

          <Reveal y={40}>
            <WishForm />
          </Reveal>
        </div>
      </div>

      <div className="relative mt-24">
        <WishesWall />
      </div>
    </section>
  );
}
