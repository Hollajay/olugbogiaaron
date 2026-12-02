import { HeartIcon } from "@/components/ui/icons";
import { Reveal } from "@/components/ui/reveal";
import { RotatingBadge } from "@/components/ui/rotating-badge";
import { SectionHeading } from "@/components/ui/section-heading";
import { Sprig } from "@/components/ui/sprig";
import { featured } from "@/lib/photos";
import { coupleTitle } from "@/lib/site";

import { CeremonyCard } from "./ceremony-card";

export function Story() {
  return (
    <section
      id="story"
      aria-labelledby="story-title"
      className="relative overflow-hidden bg-ivory-100 py-28 sm:py-36"
    >
      <div aria-hidden="true" className="absolute inset-0 texture-lace opacity-50" />
      <Sprig className="absolute -left-6 top-24 w-32 rotate-20 text-rosegold-500/60 [--sprig-bloom:#fffaf3] sm:w-44" />
      <Sprig className="absolute -right-8 bottom-24 w-36 rotate-200 text-rosegold-500/60 [--sprig-bloom:#fffaf3] sm:w-48" />

      <div className="relative mx-auto max-w-6xl px-6 sm:px-10">
        <SectionHeading
          id="story-title"
          eyebrow="Our Story"
          title={
            <>
              Two ceremonies,
              <br />
              <span className="italic text-coral-600">one</span> forever
            </>
          }
          description="We said yes in wine lace and coral beads, surrounded by family — and again in a beaded gown and a navy suit on a staircase of gold. One year later, our hearts are still full."
        />

        <div className="mt-20 grid gap-16 md:grid-cols-2 md:gap-10 lg:gap-16">
          <CeremonyCard
            image={featured.traditional}
            alt="The couple in traditional attire with coral beads"
            numeral="I"
            title="The Traditional"
            caption="Wine lace and rose-gold sequins, strands of coral beads, and a hand fan that said it all — Iyawo Aaron."
            tags={["Coral beads", "Gele & lace", "Family"]}
            badge={
              <RotatingBadge
                text="IYAWO AARON • IYAWO AARON • "
                className="size-28 rounded-full bg-wine-800 text-gold-200 shadow-xl sm:size-32"
                center={<HeartIcon size={26} className="text-coral-400" />}
              />
            }
          />
          <CeremonyCard
            image={featured.white}
            alt="The bride and groom gazing at each other by the gold railing"
            numeral="II"
            title="The White Wedding"
            caption="A navy double-breasted suit, a beaded lace gown and veil, and a gaze that needed no words."
            tags={["Lace & veil", "Gold rails", "I do"]}
            className="md:mt-28"
          />
        </div>

        <Reveal className="mx-auto mt-28 max-w-3xl text-center">
          <p className="font-display text-[clamp(1.6rem,3.6vw,2.4rem)] leading-snug text-wine-900 italic text-balance">
            “A year of learning each other, laughing louder, and choosing one another every
            single day. Thank you for walking it with us.”
          </p>
          <p className="mt-6 font-script text-4xl text-coral-600">{coupleTitle}</p>
        </Reveal>
      </div>
    </section>
  );
}
