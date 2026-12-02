import { Reveal } from "@/components/ui/reveal";
import { site } from "@/lib/site";

import { CountUp } from "./count-up";

const DAYS_IN_FIRST_YEAR = Math.round(
  (Date.parse(site.anniversaryDate) - Date.parse(site.weddingDate)) / 86_400_000,
);

const stats = [
  { value: 1, label: "Year as one", suffix: "" },
  { value: DAYS_IN_FIRST_YEAR, label: "Days of grace", suffix: "" },
  { value: 2, label: "Ceremonies", suffix: "" },
  { value: null, label: "Love, still growing", suffix: "∞" },
] as const;

/** Wine band with sequin texture: the first year in numbers. */
export function Milestones() {
  return (
    <section aria-label="Our first year in numbers" className="relative overflow-hidden bg-wine-900 py-20 text-ivory-50 sm:py-24">
      <div aria-hidden="true" className="absolute inset-0 texture-sequin opacity-70" />
      <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgb(221_106_66/0.18),transparent_60%)]" />

      <dl className="relative mx-auto grid max-w-6xl grid-cols-2 gap-y-14 px-6 sm:px-10 lg:grid-cols-4">
        {stats.map((stat, i) => (
          <Reveal key={stat.label} delay={i * 0.08} className="flex flex-col items-center text-center lg:border-l lg:border-gold-400/20 lg:first:border-l-0">
            <dt className="order-last mt-4 font-caps text-[0.62rem] tracking-[0.36em] text-gold-200/85 uppercase">
              {stat.label}
            </dt>
            <dd className="font-display text-[clamp(3.5rem,8vw,5.5rem)] leading-none font-medium text-foil">
              {stat.value === null ? stat.suffix : <CountUp to={stat.value} />}
            </dd>
          </Reveal>
        ))}
      </dl>
    </section>
  );
}
