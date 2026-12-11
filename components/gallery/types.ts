import type { StaticImageData } from "next/image";

import type { Ceremony } from "@/lib/photos";

export type GalleryFilter = "all" | Ceremony | "guests";

interface BaseItem {
  id: string;
  alt: string;
}

export interface AlbumItem extends BaseItem {
  kind: "album";
  src: StaticImageData;
  ceremony: Ceremony;
}

export interface GuestItem extends BaseItem {
  kind: "guest";
  src: string;
  width: number;
  height: number;
  blurDataUrl: string;
  ownerId: string;
  publicId: string | null;
}

export type GalleryItem = AlbumItem | GuestItem;

export const FILTERS: ReadonlyArray<{ value: GalleryFilter; label: string; short: string }> = [
  { value: "all", label: "All", short: "All" },
  { value: "traditional", label: "Traditional", short: "Trad" },
  { value: "white", label: "White Wedding", short: "White" },
  { value: "guests", label: "From Guests", short: "Guests" },
];
