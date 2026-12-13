"use client";

import { AnimatePresence, m } from "motion/react";
import Image from "next/image";

import { cloudinaryLoader } from "./cloudinary-loader";
import { useRef, useState } from "react";

import { ChevronLeftIcon, ChevronRightIcon, CloseIcon } from "@/components/ui/icons";
import { Modal } from "@/components/ui/modal";

import type { GalleryItem } from "./types";

interface LightboxProps {
  items: GalleryItem[];
  index: number | null;
  onClose: () => void;
  onIndexChange: (index: number) => void;
}

const SWIPE_THRESHOLD = 50;

function playbackUrl(url: string) {
  return url.replace("/video/upload/", "/video/upload/f_mp4,vc_h264,ac_aac,q_auto/");
}

export function Lightbox({ items, index, onClose, onIndexChange }: LightboxProps) {
  const [direction, setDirection] = useState(0);
  const pointerStart = useRef<number | null>(null);

  const open = index !== null && items.length > 0;
  const safeIndex = open ? Math.min(index, items.length - 1) : 0;
  const item = open ? items[safeIndex] : null;

  const go = (step: number) => {
    if (!open) return;
    setDirection(step);
    onIndexChange((safeIndex + step + items.length) % items.length);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      label="Photo viewer"
      className="bg-wine-950/95 backdrop-blur-sm"
      onKeyDown={(event) => {
        if (event.key === "ArrowRight") go(1);
        if (event.key === "ArrowLeft") go(-1);
      }}
    >
      {item && (
        <div
          className="absolute inset-0 flex flex-col"
          onPointerDown={(e) => {
            pointerStart.current = e.clientX;
          }}
          onPointerUp={(e) => {
            if (pointerStart.current === null) return;
            const dx = e.clientX - pointerStart.current;
            pointerStart.current = null;
            if (Math.abs(dx) > SWIPE_THRESHOLD) go(dx < 0 ? 1 : -1);
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <div className="flex items-center justify-between px-4 py-4 text-ivory-100 sm:px-8">
            <p className="font-caps text-[0.62rem] tracking-[0.36em] uppercase" aria-live="polite">
              {safeIndex + 1} <span className="opacity-50">/ {items.length}</span>
            </p>
            <button
              type="button"
              data-autofocus
              onClick={onClose}
              className="grid size-11 place-items-center rounded-full bg-ivory-50/10 transition-colors hover:bg-ivory-50/20"
              aria-label="Close viewer"
            >
              <CloseIcon size={20} />
            </button>
          </div>

          <div className="relative flex-1 touch-pan-y select-none">
            <AnimatePresence initial={false} custom={direction}>
              <m.div
                key={item.id}
                custom={direction}
                variants={{
                  enter: (d: number) => ({ opacity: 0, x: d * 60, scale: 0.98 }),
                  center: { opacity: 1, x: 0, scale: 1 },
                  exit: (d: number) => ({ opacity: 0, x: d * -60, scale: 0.98 }),
                }}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-x-3 inset-y-0 sm:inset-x-24"
              >
                {item.kind === "video" ? (
                  <video
                    className="h-full w-full object-contain"
                    src={playbackUrl(item.video.url)}
                    controls
                    autoPlay
                    playsInline
                    preload="metadata"
                    aria-label={item.alt}
                  />
                ) : item.kind === "album" ? (
                  <Image
                    src={item.src}
                    alt={item.alt}
                    fill
                    placeholder="blur"
                    sizes="100vw"
                    className="object-contain"
                    draggable={false}
                  />
                ) : (
                  <Image
                    src={item.src}
                    loader={item.publicId ? cloudinaryLoader : undefined}
                    unoptimized={!item.publicId}
                    alt={item.alt}
                    fill
                    placeholder={item.blurDataUrl ? "blur" : "empty"}
                    blurDataURL={item.blurDataUrl || undefined}
                    sizes="100vw"
                    className="object-contain"
                    draggable={false}
                  />
                )}
              </m.div>
            </AnimatePresence>

            {items.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => go(-1)}
                  className="absolute left-2 top-1/2 z-10 hidden size-12 -translate-y-1/2 place-items-center rounded-full bg-ivory-50/10 text-ivory-50 transition-colors hover:bg-ivory-50/20 sm:left-6 sm:grid"
                  aria-label="Previous photo"
                >
                  <ChevronLeftIcon size={22} />
                </button>
                <button
                  type="button"
                  onClick={() => go(1)}
                  className="absolute right-2 top-1/2 z-10 hidden size-12 -translate-y-1/2 place-items-center rounded-full bg-ivory-50/10 text-ivory-50 transition-colors hover:bg-ivory-50/20 sm:right-6 sm:grid"
                  aria-label="Next photo"
                >
                  <ChevronRightIcon size={22} />
                </button>
              </>
            )}
          </div>

          <p className="mx-auto max-w-2xl px-6 py-5 text-center text-base text-ivory-200/80 italic sm:text-lg">
            {item.alt}
          </p>
        </div>
      )}
    </Modal>
  );
}
