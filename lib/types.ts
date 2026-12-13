export interface Wish {
  id: string;
  name: string;
  message: string;
  relation: string | null;
  /** Epoch milliseconds. Estimated locally until the server confirms. */
  createdAt: number;
}

export interface NewWish {
  name: string;
  message: string;
  relation?: string;
}

export interface GuestPhoto {
  id: string;
  url: string;
  publicId: string | null;
  width: number;
  height: number;
  blurDataUrl: string;
  ownerId: string;
  createdAt: number;
}

export interface FamilyVideo {
  id: string;
  url: string;
  publicId: string | null;
  ownerId: string;
  name: string;
  ceremony: "white";
  createdAt: number;
}

export type LiveStatus = "disabled" | "loading" | "ready" | "error";

export const WISH_LIMITS = {
  name: 60,
  message: 500,
  relation: 30,
  minMessage: 2,
} as const;

export const RELATIONS = ["Family", "Friend", "Colleague", "Other"] as const;
