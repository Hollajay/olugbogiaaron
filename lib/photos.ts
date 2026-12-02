import type { StaticImageData } from "next/image";

import brideArrival from "@/public/img/bride-arrival.jpeg";
import bridalParty from "@/public/img/bridal-party.jpeg";
import bridalParty2 from "@/public/img/bridal-party-2.jpeg";
import coupleWithFamily from "@/public/img/couple-with-family.jpeg";
import groomAgbadaFriend from "@/public/img/groom-agbada-friend.jpeg";
import groomCandid from "@/public/img/groom-candid.jpeg";
import groomFriend from "@/public/img/groom-friend.jpeg";
import groomProfile from "@/public/img/groom-profile.jpeg";
import hero from "@/public/img/hero.jpeg";
import tradCouple from "@/public/img/trad-couple.jpeg";
import tradCoupleFan from "@/public/img/trad-couple-fan.jpeg";
import tradCoupleFriend from "@/public/img/trad-couple-friend.jpeg";
import tradCoupleFull from "@/public/img/trad-couple-full.jpeg";
import tradFamilyGathering from "@/public/img/trad-family-gathering.jpeg";
import whiteCoupleGaze from "@/public/img/white-couple-gaze.jpeg";
import whiteStairsGaze from "@/public/img/white-stairs-gaze.jpeg";
import whiteStairsSmile from "@/public/img/white-stairs-smile.jpeg";

export type Ceremony = "traditional" | "white";

export interface AlbumPhoto {
  id: string;
  src: StaticImageData;
  alt: string;
  ceremony: Ceremony;
}

/** Featured images used outside the gallery. */
export const featured = {
  hero,
  traditional: tradCouple,
  white: whiteCoupleGaze,
  heroAccent: tradCoupleFan,
} as const;

/**
 * The couple's own album. Order is curated so the masonry grid alternates
 * between the two ceremonies and near-identical shots sit far apart.
 */
export const album: AlbumPhoto[] = [
  { id: "hero", src: hero, ceremony: "white", alt: "Aaron and his bride smiling on a golden staircase on their wedding day" },
  { id: "trad-couple-fan", src: tradCoupleFan, ceremony: "traditional", alt: "The couple in wine traditional attire, holding a fan that reads Iyawo Aaron" },
  { id: "bridal-party", src: bridalParty, ceremony: "white", alt: "The bride and groom with their groomsman and bridesmaid" },
  { id: "groom-agbada-friend", src: groomAgbadaFriend, ceremony: "traditional", alt: "Aaron in coral beads beside a friend in a white agbada" },
  { id: "white-couple-gaze", src: whiteCoupleGaze, ceremony: "white", alt: "The bride and groom gazing at each other by the gold railing" },
  { id: "trad-family-gathering", src: tradFamilyGathering, ceremony: "traditional", alt: "The couple with friends and family at the traditional ceremony" },
  { id: "groom-candid", src: groomCandid, ceremony: "white", alt: "Aaron in a navy double-breasted suit and red paisley tie" },
  { id: "trad-couple-full", src: tradCoupleFull, ceremony: "traditional", alt: "The couple standing together in coordinated wine and rose-gold outfits" },
  { id: "couple-with-family", src: coupleWithFamily, ceremony: "white", alt: "The newlyweds with family at the wedding" },
  { id: "bride-arrival", src: brideArrival, ceremony: "traditional", alt: "The bride in gele and sequinned lace at the traditional ceremony" },
  { id: "white-stairs-gaze", src: whiteStairsGaze, ceremony: "white", alt: "The couple posing on the staircase in a navy suit and beaded lace gown" },
  { id: "trad-couple-friend", src: tradCoupleFriend, ceremony: "traditional", alt: "The couple in traditional attire with a friend dressed in white" },
  { id: "groom-profile", src: groomProfile, ceremony: "white", alt: "A profile portrait of Aaron in his wedding suit" },
  { id: "groom-friend", src: groomFriend, ceremony: "traditional", alt: "Aaron in traditional attire with a friend" },
  { id: "bridal-party-2", src: bridalParty2, ceremony: "white", alt: "The wedding party posing together after the ceremony" },
  { id: "trad-couple", src: tradCouple, ceremony: "traditional", alt: "Aaron and his bride smiling in traditional attire and coral beads" },
  { id: "white-stairs-smile", src: whiteStairsSmile, ceremony: "white", alt: "The bride and groom smiling on the staircase" },
];
