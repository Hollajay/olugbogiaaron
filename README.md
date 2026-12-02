# Mr. & Mrs. Olugbogi — One Year of Forever

A first-anniversary website for Aaron and his bride (married **13 December 2025**).
Guests open a wine-and-coral invitation book, step into the celebration, browse the
album, add their own photos and leave wishes that drift across a live wall.

Built with **Next.js 16** (App Router, Cache Components), **React 19**, **Tailwind CSS 4**,
**Motion** and **Firebase** (Auth, Firestore, Storage).

---

## Quick start

```bash
npm install
cp .env.example .env.local   # then fill in your Firebase web config
npm run dev                  # http://localhost:3000
```

The site runs without Firebase too: the album, story and countdown all work, and the
upload button and wishes wall show a friendly "coming soon" state until you connect it.

## Firebase setup (one time, ~10 minutes)

1. **Create a project** at <https://console.firebase.google.com> and add a **Web app**.
   Copy its config values into `.env.local` (see `.env.example`).
2. **Authentication → Sign-in method → enable _Anonymous_.**
   Every guest silently gets an anonymous account on their device. That is how the site
   knows which photos a guest uploaded, so only they can delete them.
3. **Firestore Database → Create database** (production mode, any region).
4. **Storage → Get started.**
   Since late 2024, new default Storage buckets require the **Blaze (pay-as-you-go)** plan.
   Usage for a site like this normally stays inside the free allowance, but set a
   **budget alert** in Google Cloud Billing for peace of mind.
5. **Deploy the security rules** in this repo:

   ```bash
   npm i -g firebase-tools
   firebase login
   firebase use --add            # pick your project
   firebase deploy --only firestore:rules,storage
   ```

   - `firestore.rules`: anyone can read; signed-in guests can create well-formed wishes and
     photo records; only a photo's uploader can delete it; nobody can edit.
   - `storage.rules`: guests can only write WebP/JPEG images under 10 MB into their own folder
     (`gallery/{uid}/…`) and only delete their own files.

> **Moderation:** to remove an unwanted wish or photo, delete it from the Firebase console
> (Firestore → `wishes` / `photos`). For extra protection against bots, consider enabling
> **App Check** with reCAPTCHA Enterprise.

## Make it yours

Everything personal lives in **`lib/site.ts`**:

| Field             | What it does                                                                 |
| ----------------- | ---------------------------------------------------------------------------- |
| `wife`            | The bride's first name. Empty = "Mr. & Mrs. Olugbogi" everywhere; filled = "Aaron & …" on the invitation, hero and footer, plus a two-letter monogram on the wax seal. |
| `weddingDate`     | Drives the date text and the "married for N days" counter after the anniversary. |
| `anniversaryDate` | Countdown target; on the day the hero switches to "Cheers to one year!".    |
| `courtesy`        | Footer credit (Hincas Dev).                                                  |

- **Album photos:** `lib/photos.ts` (add an import + an entry; captions double as alt text).
- **Story copy:** `components/story/story.tsx`.
- **Palette:** `app/globals.css` (`@theme`): wine-chocolate, coral, rose-gold and gold,
  taken from the traditional ceremony outfits.

## What's inside

```
app/
  layout.tsx            fonts, metadata, pre-paint intro script, MotionProvider
  page.tsx              composes the sections
  globals.css           design tokens, textures, intro choreography
components/
  intro/                the opening book (state machine + variants, cover, invitation page)
  hero/                 hero + live countdown
  story/                "Two ceremonies, one forever"
  milestones/           first year in numbers (count-up)
  gallery/              album + guest uploads, delete-own, lightbox, upload tray
  wishes/               wish form, auto-scrolling wishes wall, reader dialog
  layout/               navbar, footer
  ui/                   Reveal, Modal, WaxSeal, CoralBeads, Sprig, icons…
lib/
  site.ts               ← personal details
  photos.ts             album manifest (static imports → blur placeholders)
  firebase/             lazy-loaded SDK bootstrap, wishes & photos services
  hooks/                live Firestore queries, auth uid, viewport proximity, shared clock
  image/compress.ts     in-browser resize + WebP encode before upload
firestore.rules, storage.rules, firebase.json
```

### The intro

`components/intro/intro-book.tsx` runs a small state machine:
`enter → idle → opening → reading → leaving`. The book rises in, opens itself after a
beat (or when the seal is tapped), shows the invitation, then turns the page while the
camera zooms through it into the hero. Every element defines every phase in
`intro-variants.ts`, which is type-checked so none can be missed.

- Plays once per browser session. A tiny inline script in `<head>` sets
  `<html data-intro="skip">` before first paint on later visits, so there's no flash.
- **Skip** button, **Esc** to skip, **Enter/Space/tap** to advance, a watchdog so no one
  is ever stuck, and `prefers-reduced-motion` support throughout.

### Performance

- The page is **fully static** (prerendered at build).
- **Firebase is code-split** (~200 KB gzip) and only downloaded when the gallery or wishes
  section comes within ~800px of the viewport, or when a guest starts typing a wish.
- Motion features load lazily via `LazyMotion` (`domAnimation` only).
- Album images are statically imported, so they get automatic **blur placeholders**, AVIF/WebP
  and responsive `sizes`. The hero image is preloaded during the intro.
- Guest uploads are **compressed in the browser** (max 2048px WebP, ~82%) with a
  20px blur placeholder stored alongside, so uploads are fast and the gallery stays light.
- Firestore uses a **persistent IndexedDB cache**: returning visitors see wishes instantly.
- The wishes marquee is a pure CSS transform animation (compositor only) and pauses on
  hover/focus.

## Scripts

```bash
npm run dev     # development
npm run build   # production build (also type-checks)
npm run start   # serve the production build
npm run lint    # ESLint
```

## Deploying

Any Next.js host works (Vercel is simplest). Add the `NEXT_PUBLIC_FIREBASE_*` variables and
`NEXT_PUBLIC_SITE_URL` (your final URL, used for share previews) in the host's environment
settings. Firebase 13 declares Node ≥ 24.12; pick Node 24 on your host.

---

Courtesy of **Hincas Dev**.
