import Image, { type StaticImageData } from "next/image";
import type { ReactNode } from "react";

import { Reveal } from "@/components/ui/reveal";
import { cn } from "@/lib/cn";

interface CeremonyCardProps {
  image: StaticImageData;
  alt: string;
  numeral: string;
  title: string;
  caption: string;
  tags: string[];
  badge?: ReactNode;
  className?: string;
}

export function CeremonyCard({
  image,
  alt,
  numeral,
  title,
  caption,
  tags,
  badge,
  className,
}: CeremonyCardProps) {
  return (
    <Reveal className={cn("group", className)} y={48}>
      <article>
        <div className="relative">
          <div className="absolute -inset-3 rounded-t-full rounded-b-3xl border border-gold-500/40 transition-transform duration-700 ease-luxe group-hover:scale-[1.015]" />
          <div className="relative aspect-4/5 overflow-hidden rounded-t-full rounded-b-3xl bg-ivory-300 shadow-[0_40px_70px_-35px_rgb(54_22_18/0.6)]">
            <Image
              src={image}
              alt={alt}
              fill
              placeholder="blur"
              sizes="(min-width: 768px) 45vw, 92vw"
              className="object-cover object-[50%_25%] transition-transform duration-[1.6s] ease-luxe group-hover:scale-105"
            />
            <div className="absolute inset-x-0 bottom-0 h-1/3 bg-linear-to-t from-wine-950/50 to-transparent" />
            <span className="absolute bottom-5 left-6 font-display text-6xl leading-none text-ivory-50/90 italic">
              {numeral}
            </span>
          </div>
          {badge && <div className="absolute -right-3 -top-3 sm:-right-6 sm:-top-6">{badge}</div>}
        </div>

        <div className="mt-10 px-2">
          <h3 className="font-display text-4xl font-medium text-wine-900">{title}</h3>
          <p className="mt-4 text-lg leading-relaxed text-wine-700/90 text-pretty">{caption}</p>
          <ul className="mt-6 flex flex-wrap gap-2" aria-label={`${title} highlights`}>
            {tags.map((tag) => (
              <li
                key={tag}
                className="rounded-full border border-wine-800/15 bg-ivory-50/70 px-3.5 py-1.5 font-caps text-[0.58rem] tracking-[0.24em] text-wine-700 uppercase"
              >
                {tag}
              </li>
            ))}
          </ul>
        </div>
      </article>
    </Reveal>
  );
}
