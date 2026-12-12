"use client";

import { useEffect, useState } from "react";

import { cn } from "@/lib/cn";
import { monogram, navLinks, site } from "@/lib/site";

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      setScrolled(window.scrollY > 48);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <header
      className={cn(
        "site-nav fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow,opacity,transform,color] duration-500 ease-luxe",
        scrolled
          ? "bg-ivory-50/85 text-wine-900 shadow-[0_10px_30px_-20px_rgb(54_22_18/0.5)] backdrop-blur-md"
          : "text-ivory-50 lg:text-wine-900",
      )}
    >
      <nav
        aria-label="Primary"
        className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8 lg:h-20 lg:px-12"
      >
        <a href="#home" className="group flex items-center gap-3" aria-label={`Back to top of the ${site.surname} site`}>
          <span
            className={cn(
              "grid size-9 place-items-center rounded-full border font-script text-xl transition-colors",
              scrolled ? "border-gold-500/60 text-wine-800" : "border-current/40",
            )}
          >
            {monogram}
          </span>
          <span className="font-caps text-[0.72rem] tracking-[0.36em] uppercase">{site.surname}</span>
        </a>

        <ul className="hidden items-center gap-10 md:flex">
          {navLinks.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                className="relative font-caps text-[0.68rem] tracking-[0.3em] uppercase after:absolute after:-bottom-1.5 after:left-0 after:h-px after:w-full after:origin-left after:scale-x-0 after:bg-coral-500 after:transition-transform after:duration-500 hover:after:scale-x-100"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        <a
          href="#wishes"
          className={cn(
            "rounded-full px-5 py-2.5 font-caps text-[0.62rem] tracking-[0.28em] uppercase transition-colors",
            scrolled
              ? "bg-wine-800 text-ivory-50 hover:bg-wine-700"
              : "bg-ivory-50/15 text-ivory-50 ring-1 ring-ivory-50/40 backdrop-blur-sm hover:bg-ivory-50/25 lg:bg-wine-800 lg:text-ivory-50 lg:ring-0 lg:hover:bg-wine-700",
          )}
        >
          Send a wish
        </a>
      </nav>
    </header>
  );
}
