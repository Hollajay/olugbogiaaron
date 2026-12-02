"use client";

import { type RefObject, useEffect, useState } from "react";

/**
 * Flips to `true` once the element is within `rootMargin` of the viewport and
 * stays true. Used to defer loading Firebase until a section is about to show.
 */
export function useNearViewport(
  ref: RefObject<Element | null>,
  rootMargin = "800px 0px",
) {
  const [near, setNear] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || near) return;
    if (!("IntersectionObserver" in window)) {
      const id = requestAnimationFrame(() => setNear(true));
      return () => cancelAnimationFrame(id);
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setNear(true);
          observer.disconnect();
        }
      },
      { rootMargin },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref, rootMargin, near]);

  return near;
}
