"use client";

import { m } from "motion/react";
import { useRef, useState } from "react";

import { CloseIcon } from "@/components/ui/icons";
import { Modal } from "@/components/ui/modal";
import { useLiveQuery, type LiveQueryStarter } from "@/lib/hooks/use-live-query";
import { useNearViewport } from "@/lib/hooks/use-near-viewport";
import type { Wish } from "@/lib/types";

import { formatWishDate } from "./wish-card";
import { MarqueeRow } from "./wishes-marquee";

const startWishes: LiveQueryStarter<Wish> = (onData, onError) =>
  import("@/lib/firebase/wishes").then((api) => api.subscribeToWishes(onData, onError));

/** Below this many wishes, one row reads better than two. */
const TWO_ROW_THRESHOLD = 6;

export function WishesWall() {
  const ref = useRef<HTMLDivElement>(null);
  const near = useNearViewport(ref);
  const { status, data: wishes } = useLiveQuery(startWishes, near);
  const [selected, setSelected] = useState<Wish | null>(null);

  const rows =
    wishes.length >= TWO_ROW_THRESHOLD
      ? [wishes.filter((_, i) => i % 2 === 0), wishes.filter((_, i) => i % 2 === 1)]
      : [wishes];

  return (
    <div ref={ref} className="relative">
      <p className="mb-6 text-center font-caps text-[0.62rem] tracking-[0.36em] text-gold-200/80 uppercase" aria-live="polite">
        {status === "ready" && wishes.length > 0
          ? `${wishes.length} ${wishes.length === 1 ? "wish" : "wishes"} and counting`
          : " "}
      </p>

      {status === "loading" && <SkeletonRow />}

      {status === "ready" && wishes.length > 0 && (
        <div className="space-y-2">
          {rows.map((row, i) => (
            <MarqueeRow key={i} wishes={row} reverse={i === 1} onSelect={setSelected} />
          ))}
        </div>
      )}

      {status === "ready" && wishes.length === 0 && (
        <EmptyState title="The wall is waiting" body="No wishes yet — be the very first to write one." />
      )}
      {status === "error" && (
        <EmptyState title="Couldn’t load wishes" body="Please refresh the page in a moment." />
      )}
      {status === "disabled" && (
        <EmptyState
          title="Wishes wall coming soon"
          body="It goes live as soon as Firebase is connected."
        />
      )}

      <Modal
        open={selected !== null}
        onClose={() => setSelected(null)}
        label={selected ? `Wish from ${selected.name}` : "Wish"}
        className="grid place-items-center bg-wine-950/80 p-4 backdrop-blur-sm"
      >
        {selected && (
          <m.article
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full max-w-lg overflow-hidden rounded-[2rem] bg-ivory-50 p-8 text-wine-900 shadow-2xl sm:p-10"
          >
            <span aria-hidden="true" className="absolute inset-0 texture-lace opacity-40" />
            <button
              type="button"
              data-autofocus
              onClick={() => setSelected(null)}
              className="absolute right-4 top-4 grid size-10 place-items-center rounded-full text-wine-700 transition-colors hover:bg-wine-800/10"
              aria-label="Close"
            >
              <CloseIcon size={18} />
            </button>
            <span aria-hidden="true" className="relative block font-display text-7xl leading-[0.6] text-coral-400">
              “
            </span>
            <p className="relative mt-4 max-h-[55svh] overflow-y-auto text-xl leading-relaxed whitespace-pre-line">
              {selected.message}
            </p>
            <footer className="relative mt-8 border-t border-wine-800/10 pt-5">
              <p className="font-caps text-sm tracking-[0.2em] uppercase">{selected.name}</p>
              <p className="mt-1 text-wine-600">
                {selected.relation ? <span className="text-coral-600 italic">{selected.relation} · </span> : null}
                {formatWishDate(selected.createdAt)}
              </p>
            </footer>
          </m.article>
        )}
      </Modal>
    </div>
  );
}

function SkeletonRow() {
  return (
    <div className="mask-fade-x flex gap-5 overflow-hidden py-4" aria-hidden="true">
      {Array.from({ length: 5 }, (_, i) => (
        <div key={i} className="relative h-64 w-[19.5rem] shrink-0 overflow-hidden rounded-[1.75rem] bg-ivory-50/10 sm:w-[22rem]">
          <div className="absolute inset-0 animate-shimmer bg-linear-to-r from-transparent via-ivory-50/10 to-transparent" />
        </div>
      ))}
    </div>
  );
}

function EmptyState({ title, body }: { title: string; body: string }) {
  return (
    <div className="mx-auto max-w-md rounded-[1.75rem] border border-dashed border-gold-400/40 px-8 py-12 text-center">
      <p className="font-display text-3xl text-ivory-50 italic">{title}</p>
      <p className="mt-3 text-ivory-200/75">{body}</p>
    </div>
  );
}
