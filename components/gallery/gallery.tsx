"use client";

import { AnimatePresence } from "motion/react";
import { useCallback, useMemo, useRef, useState } from "react";

import { ImagePlusIcon } from "@/components/ui/icons";
import { SectionHeading } from "@/components/ui/section-heading";
import { cn } from "@/lib/cn";
import { isFirebaseConfigured } from "@/lib/firebase/config";
import { useLiveQuery, type LiveQueryStarter } from "@/lib/hooks/use-live-query";
import { useNearViewport } from "@/lib/hooks/use-near-viewport";
import { useUid } from "@/lib/hooks/use-uid";
import { album } from "@/lib/photos";
import type { GuestPhoto } from "@/lib/types";

import { GalleryTile } from "./gallery-tile";
import { Lightbox } from "./lightbox";
import { FILTERS, type AlbumItem, type GalleryFilter, type GalleryItem, type GuestItem, type VideoItem } from "./types";
import { VideoGalleryTile } from "./video-gallery-tile";
import { UploadTray } from "./upload-tray";
import { useUploader } from "./use-uploader";

const PAGE_SIZE = 12;

const startPhotos: LiveQueryStarter<GuestPhoto> = (onData, onError) =>
  import("@/lib/firebase/photos").then((api) => api.subscribeToPhotos(onData, onError));

const startVideos: LiveQueryStarter<import("@/lib/types").FamilyVideo> = (onData, onError) =>
  import("@/lib/firebase/videos").then((api) => api.subscribeToFamilyVideos(onData, onError));

const albumItems: AlbumItem[] = album.map((p) => ({
  kind: "album",
  id: p.id,
  src: p.src,
  alt: p.alt,
  ceremony: p.ceremony,
}));

export function Gallery() {
  const sectionRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const near = useNearViewport(sectionRef);
  const { status, data: guestPhotos } = useLiveQuery(startPhotos, near);
  const { data: familyVideos } = useLiveQuery(startVideos, near);
  const uid = useUid(near);

  const [filter, setFilter] = useState<GalleryFilter>("all");
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const flash = useCallback((message: string) => {
    setNotice(message);
    window.setTimeout(() => setNotice((m) => (m === message ? null : m)), 4500);
  }, []);

  const { jobs, addFiles, dismiss, busy } = useUploader((uploaded) => {
    if (uploaded > 0) {
      setFilter("guests");
      setVisible(PAGE_SIZE);
      flash(uploaded === 1 ? "Your photo is in the gallery. Thank you!" : `${uploaded} photos added. Thank you!`);
      gridRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });

  const guestItems = useMemo<GuestItem[]>(
    () =>
      guestPhotos.map((p) => ({
        kind: "guest",
        id: p.id,
        src: p.url,
        width: p.width,
        height: p.height,
        blurDataUrl: p.blurDataUrl,
        ownerId: p.ownerId,
        publicId: p.publicId,
        alt: "A moment shared by a guest",
      })),
    [guestPhotos],
  );

  const videoItems = useMemo<VideoItem[]>(
    () => familyVideos.map((video) => ({
      kind: "video",
      id: `video-${video.id}`,
      video,
      ceremony: "white",
      alt: video.name,
    })),
    [familyVideos],
  );

  const filtered = useMemo<GalleryItem[]>(() => {
    switch (filter) {
      case "guests":
        return guestItems;
      case "white":
        return [...albumItems.filter((p) => p.ceremony === filter), ...videoItems];
      case "traditional":
        return albumItems.filter((p) => p.ceremony === filter);
      default:
        return [...albumItems, ...guestItems, ...videoItems];
    }
  }, [filter, guestItems, videoItems]);

  const counts: Record<GalleryFilter, number> = {
    all: albumItems.length + guestItems.length + videoItems.length,
    traditional: albumItems.filter((p) => p.ceremony === "traditional").length,
    white: albumItems.filter((p) => p.ceremony === "white").length + videoItems.length,
    guests: guestItems.length,
  };

  const shown = filtered.slice(0, visible);

  const handleDelete = useCallback(
    async (item: GalleryItem) => {
      if (item.kind !== "guest") return;
      try {
        const api = await import("@/lib/firebase/photos");
        await api.deletePhoto(item);
        flash("Photo removed.");
      } catch (error) {
        console.error("[gallery] delete failed", error);
        flash("Couldn't delete that photo. Please try again.");
        throw error;
      }
    },
    [flash],
  );

  const uploadsEnabled = isFirebaseConfigured;

  return (
    <section
      id="gallery"
      ref={sectionRef}
      aria-labelledby="gallery-title"
      className="relative bg-ivory-50 py-28 sm:py-36"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
        <SectionHeading
          id="gallery-title"
          eyebrow="Gallery"
          title={
            <>
              Moments we <span className="italic text-coral-600">treasure</span>
            </>
          }
          description="If you took photos at either ceremony, we’d love to see them. You can add them here."
        />

        {/* Toolbar */}
        <div className="mt-14 flex flex-col items-center gap-5 md:flex-row md:justify-between">
          <div role="group" aria-label="Filter photos" className="flex max-w-full gap-1.5 overflow-x-auto rounded-full bg-ivory-200/70 p-1.5 [scrollbar-width:none]">
            {FILTERS.map((f) => (
              <button
                key={f.value}
                type="button"
                aria-pressed={filter === f.value}
                onClick={() => {
                  setFilter(f.value);
                  setVisible(PAGE_SIZE);
                }}
                className={cn(
                  "shrink-0 rounded-full px-3.5 py-2 font-caps text-[0.58rem] tracking-[0.18em] uppercase transition-colors duration-300 sm:px-5 sm:tracking-[0.24em]",
                  filter === f.value
                    ? "bg-wine-800 text-ivory-50 shadow-[0_8px_18px_-10px_rgb(54_22_18/0.8)]"
                    : "text-wine-700 hover:bg-ivory-50",
                )}
              >
                <span className="sm:hidden">{f.short}</span>
                <span className="hidden sm:inline">{f.label}</span>
                <span className="ml-1.5 opacity-60">{counts[f.value]}</span>
              </button>
            ))}
          </div>

          <div className="flex flex-col items-center gap-1.5 md:items-end">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              className="sr-only"
              tabIndex={-1}
              aria-hidden="true"
              onChange={(e) => {
                if (e.target.files?.length) {
                  const added = addFiles(e.target.files);
                  if (!added) flash("Please choose image files.");
                }
                e.target.value = "";
              }}
            />
            <button
              type="button"
              disabled={!uploadsEnabled}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2.5 rounded-full bg-coral-500 px-6 py-3 font-caps text-[0.62rem] tracking-[0.26em] text-ivory-50 uppercase shadow-[0_14px_30px_-14px_rgb(194_83_46/0.9)] transition-[background-color,translate] duration-300 hover:-translate-y-0.5 hover:bg-coral-600 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
            >
              <ImagePlusIcon size={17} />
              {busy ? "Adding photos…" : "Add your photos"}
            </button>
            <p className="text-sm text-wine-600/80">
              {uploadsEnabled
                ? "Added the wrong one? You can delete photos you uploaded."
                : "Uploads switch on once Firebase is connected."}
            </p>
          </div>
        </div>

        <p role="status" aria-live="polite" className={cn("mt-6 text-center text-wine-700 transition-opacity", notice ? "opacity-100" : "opacity-0")}>
          {notice ?? " "}
        </p>

        {/* Grid */}
        <div ref={gridRef} className="mt-4 scroll-mt-24">
          {filter === "guests" && status === "loading" && near && (
            <p className="py-16 text-center text-wine-600">Loading guests’ photos…</p>
          )}
          {filter === "guests" && status === "error" && (
            <p className="py-16 text-center text-wine-600">We couldn’t load guests’ photos right now. Please refresh.</p>
          )}
          {filter === "guests" && (status === "ready" || status === "disabled") && guestItems.length === 0 && (
            <div className="mx-auto max-w-md py-16 text-center">
              <p className="font-display text-3xl text-wine-900 italic">No guest photos yet</p>
              <p className="mt-3 text-wine-700/80">Be the first to share a moment from the day.</p>
            </div>
          )}

          <div className="columns-2 gap-3 sm:gap-4 md:columns-3 xl:columns-4">
            <AnimatePresence initial={false}>
              {shown.map((item, i) => (
                item.kind === "video" ? <VideoGalleryTile key={item.id} item={item} /> : (
                  <GalleryTile
                    key={item.id}
                    item={item}
                    index={i}
                    canDelete={item.kind === "guest" && item.publicId !== null && uid !== null && item.ownerId === uid}
                    onOpen={setLightboxIndex}
                    onDelete={handleDelete}
                  />
                )
              ))}
            </AnimatePresence>
          </div>

          {filtered.length > visible && (
            <div className="mt-12 text-center">
              <button
                type="button"
                onClick={() => setVisible((v) => v + PAGE_SIZE)}
                className="rounded-full px-8 py-3.5 font-caps text-[0.62rem] tracking-[0.3em] text-wine-800 uppercase ring-1 ring-wine-800/25 transition-colors hover:bg-wine-800 hover:text-ivory-50"
              >
                Show more · {filtered.length - visible}
              </button>
            </div>
          )}
        </div>
      </div>

      <Lightbox
        items={filtered}
        index={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onIndexChange={setLightboxIndex}
      />
      <UploadTray jobs={jobs} onDismiss={dismiss} />
    </section>
  );
}
