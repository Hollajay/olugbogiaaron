import { ArrowUpIcon, HeartIcon } from "@/components/ui/icons";
import { Ornament } from "@/components/ui/ornament";
import { WaxSeal } from "@/components/ui/wax-seal";
import { coupleNames, dates, monogram, navLinks, site } from "@/lib/site";

export function Footer() {
  return (
    <footer className="relative overflow-hidden bg-wine-950 text-ivory-100">
      <div aria-hidden="true" className="absolute inset-0 texture-sequin opacity-40" />
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-gold-400/50 to-transparent" />

      <div className="relative mx-auto flex max-w-5xl flex-col items-center px-6 pt-24 pb-10 text-center">
        <WaxSeal monogram={monogram} className="w-24" />
        <p className="mt-8 font-script text-5xl text-gold-200">Thank you</p>
        <p className="mt-4 max-w-lg text-lg leading-relaxed text-ivory-200/80">
          for the love, the prayers and the dancing. Here’s to many more years together.
        </p>
        <Ornament className="mt-10 text-gold-500/80" />
        <p className="mt-8 font-caps text-[0.95rem] tracking-[0.3em] uppercase">{coupleNames}</p>
        <p className="mt-2 font-caps text-[0.62rem] tracking-[0.42em] text-gold-300/80">
          {dates.weddingDots} — {dates.anniversaryDots}
        </p>

        <nav aria-label="Footer" className="mt-12">
          <ul className="flex flex-wrap justify-center gap-x-8 gap-y-3">
            {navLinks.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  className="font-caps text-[0.62rem] tracking-[0.3em] text-ivory-200/75 uppercase transition-colors hover:text-gold-200"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <a
          href="#home"
          className="mt-12 grid size-12 place-items-center rounded-full ring-1 ring-gold-400/40 transition-colors hover:bg-gold-400/10"
          aria-label="Back to top"
        >
          <ArrowUpIcon size={18} />
        </a>

        <div className="mt-16 flex w-full flex-col items-center justify-between gap-3 border-t border-ivory-50/10 pt-8 text-sm text-ivory-200/60 sm:flex-row">
          <p>
            © {dates.anniversary.year} {site.surname} family
          </p>
          <p className="flex items-center gap-1.5">
            Made with <HeartIcon size={14} className="text-coral-400" /> · Courtesy of{" "}
            <span className="font-caps text-[0.7rem] tracking-[0.2em] text-gold-200 uppercase">{site.courtesy}</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
