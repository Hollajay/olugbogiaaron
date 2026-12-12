/**
 * Single source of truth for everything personal on the site.
 * Edit the values here; every section reads from this file.
 */

const TIME_ZONE = "Africa/Lagos";

export const site = {
  husband: "Aaron",
  /**
   * The bride's first name. Leave empty to use "Mr & Mrs Olugbogi Aaron" everywhere;
   * fill it in to show "Aaron & <name>" on the invitation, hero and footer.
   */
  wife: "",
  surname: "Olugbogi",
  /** Wedding day, midnight West Africa Time. */
  weddingDate: "2025-12-13T00:00:00+01:00",
  /** First anniversary, midnight West Africa Time. */
  anniversaryDate: "2026-12-13T00:00:00+01:00",
  timeZone: TIME_ZONE,
  courtesy: "Hincas Dev",
} as const;

export const formalName = `${site.surname} ${site.husband}`;
export const coupleTitle = `Mr & Mrs ${formalName}`;

export const coupleNames = site.wife
  ? `${site.husband} & ${site.wife}`
  : coupleTitle;

export const monogram = site.wife
  ? `${site.husband[0]}${site.wife[0]}`
  : site.surname[0];

const dateParts = (iso: string) => {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: TIME_ZONE,
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    weekday: "long",
  }).formatToParts(new Date(iso));
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value ?? "";
  return {
    day: get("day"),
    month: get("month"),
    year: get("year"),
    weekday: get("weekday"),
  };
};

const wedding = dateParts(site.weddingDate);
const anniversary = dateParts(site.anniversaryDate);

export const dates = {
  wedding,
  anniversary,
  /** e.g. "13 · 12 · 2025" */
  weddingDots: `${wedding.day} · ${wedding.month} · ${wedding.year}`,
  /** e.g. "13 · 12 · 2026" */
  anniversaryDots: `${anniversary.day} · ${anniversary.month} · ${anniversary.year}`,
  /** e.g. "Saturday, 13 December 2025" */
  weddingLong: new Intl.DateTimeFormat("en-GB", {
    timeZone: TIME_ZONE,
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(site.weddingDate)),
  monthName: new Intl.DateTimeFormat("en-GB", {
    timeZone: TIME_ZONE,
    month: "long",
  }).format(new Date(site.weddingDate)),
} as const;

export const navLinks = [
  { href: "#story", label: "Our Story" },
  { href: "#gallery", label: "Gallery" },
  { href: "#wishes", label: "Wishes" },
] as const;
