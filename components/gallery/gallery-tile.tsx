"use client";

import { m } from "motion/react";
import Image from "next/image";

import { cloudinaryLoader } from "./cloudinary-loader";
import { useState } from "react";

import { CloseIcon, ExpandIcon, SpinnerIcon, TrashIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";

import type { AlbumItem, GuestItem } from "./types";

const SIZES = "(min-width: 1280px) 24vw, (min-width: 768px) 31vw, 47vw";

interface GalleryTileProps {
  item: AlbumItem | GuestItem;
  index: number;
  canDelete: boolean;
  onOpen: (index: number) => void;
  onDelete: (item: GuestItem) => Promise<void>;
}

export function GalleryTile({ item, index, canDelete, onOpen, onDelete }: GalleryTileProps) {
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    if (item.kind !== "guest") return;
    setDeleting(true);
    try {
      await onDelete(item);
    } catch {
      setDeleting(false);
      setConfirming(false);
    }
  };

  return (
    <m.figure
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.92, transition: { duration: 0.35 } }}
      viewport={{ once: true, margin: "0px 0px -8% 0px" }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: (index % 4) * 0.06 }}
      className="group relative mb-3 break-inside-avoid overflow-hidden rounded-2xl bg-ivory-300 shadow-[0_18px_40px_-28px_rgb(54_22_18/0.7)] sm:mb-4"
    >
      <button
        type="button"
        onClick={() => onOpen(index)}
        className="relative block w-full cursor-zoom-in focus-visible:outline-offset-[-4px]"
        aria-label={`View photo: ${item.alt}`}
      >
        {item.kind === "album" ? (
          <Image
            src={item.src}
            alt={item.alt}
            placeholder="blur"
            sizes={SIZES}
            className="h-auto w-full transition-transform duration-[1.2s] ease-luxe group-hover:scale-[1.04]"
          />
        ) : (
          <Image
            src={item.src}
            loader={item.publicId ? cloudinaryLoader : undefined}
            unoptimized={!item.publicId}
            alt={item.alt}
            width={item.width}
            height={item.height}
            placeholder={item.blurDataUrl ? "blur" : "empty"}
            blurDataURL={item.blurDataUrl || undefined}
            sizes={SIZES}
            className="h-auto w-full transition-transform duration-[1.2s] ease-luxe group-hover:scale-[1.04]"
          />
        )}
        <span className="pointer-events-none absolute inset-0 bg-linear-to-t from-wine-950/45 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
        <span className="pointer-events-none absolute bottom-3 right-3 grid size-9 place-items-center rounded-full bg-ivory-50/85 text-wine-800 opacity-0 transition-opacity duration-500 group-hover:opacity-100">
          <ExpandIcon size={15} />
        </span>
      </button>

      {item.kind === "guest" && (
        <figcaption className="pointer-events-none absolute left-3 top-3 rounded-full bg-wine-900/75 px-2.5 py-1 font-caps text-[0.5rem] tracking-[0.24em] text-ivory-50 uppercase backdrop-blur-sm">
          {canDelete ? "Your photo" : "Guest"}
        </figcaption>
      )}

      {canDelete && (
        <div className="absolute right-3 top-3 flex items-center gap-1.5">
          {confirming ? (
            <div className="flex items-center gap-1 rounded-full bg-ivory-50/95 p-1 pl-3 shadow-lg">
              <span className="font-caps text-[0.52rem] tracking-[0.2em] text-wine-800 uppercase">Delete?</span>
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting}
                className="grid size-7 place-items-center rounded-full bg-coral-600 text-ivory-50 transition-colors hover:bg-coral-700 disabled:opacity-70"
                aria-label="Yes, delete this photo"
              >
                {deleting ? <SpinnerIcon size={14} /> : <TrashIcon size={14} />}
              </button>
              <button
                type="button"
                onClick={() => setConfirming(false)}
                disabled={deleting}
                className="grid size-7 place-items-center rounded-full text-wine-800 transition-colors hover:bg-wine-800/10"
                aria-label="Keep this photo"
              >
                <CloseIcon size={14} />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirming(true)}
              className={cn(
                "grid size-9 place-items-center rounded-full bg-ivory-50/90 text-coral-700 shadow-md transition-[opacity,background-color] hover:bg-ivory-50",
                "opacity-100 md:opacity-0 md:group-focus-within:opacity-100 md:group-hover:opacity-100",
              )}
              aria-label="Delete this photo (you added it)"
            >
              <TrashIcon size={16} />
            </button>
          )}
        </div>
      )}
    </m.figure>
  );
}
