# Mr. & Mrs. Olugbogi — One Year of Forever

A first-anniversary website for Aaron and his bride (married **13 December 2025**).
Guests open a wine-and-coral invitation book, step into the celebration, browse the
album, add their own photos and leave wishes that drift across a live wall.

Built with **Next.js 16** (App Router, Cache Components), **React 19**, **Tailwind CSS 4**,
**Motion**, **Firebase** (Anonymous Auth and Firestore), and **Cloudinary**.

---

## Quick start

```bash
npm install
cp -n .env.example .env.local # then fill in the Firebase and Cloudinary settings
npm run dev                  # http://localhost:3000
```

The site runs without Firebase too: the album, story and countdown all work, and the
upload button and wishes wall show a friendly "coming soon" state until you connect it.

## Firebase setup

1. Create a project on the **Spark** plan in the [Firebase console](https://console.firebase.google.com/).
   Add a Web app and copy its public config into the `NEXT_PUBLIC_FIREBASE_*` variables.
2. In **Authentication → Sign-in method**, enable **Anonymous**. Guests keep their anonymous
   account in the browser. That account lets them remove photos they uploaded.
3. Create the default **Firestore Database** in production mode. Deploy the rules from this repo
   before opening the gallery to guests:

   ```bash
   npx firebase-tools login
   npx firebase-tools deploy --only firestore:rules --project YOUR_PROJECT_ID
   ```

   Wishes keep the existing public reads and validated anonymous submissions. Photos are publicly
   readable, with writes reserved for the server. The operation queue and rate limits are private.
4. In Google Cloud Console **IAM & Admin → Service Accounts**, create a dedicated gallery service
   account in the same project. Grant **Cloud Datastore User** (`roles/datastore.user`) for Firestore
   and **Firebase Authentication Viewer** (`roles/firebaseauth.viewer`) for revoked-token and
   disabled-account checks. Create a JSON key and set `FIREBASE_ADMIN_CLIENT_EMAIL` and
   `FIREBASE_ADMIN_PRIVATE_KEY` from its `client_email` and `private_key`. Keep the JSON key and
   both settings out of source control. The app supports real newlines and escaped `\n` in the key.

## Cloudinary setup

1. Create a [Cloudinary Free](https://cloudinary.com/pricing) account. In your product environment,
   open **Settings → API Keys** and set `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and
   `CLOUDINARY_API_SECRET` in the Next.js server environment. Keep these settings out of browser
   bundles. You do not need an upload preset. Disable unused unsigned upload presets.
2. Use public image delivery on `res.cloudinary.com`. Gallery images use public IDs under
   `anniversary-gallery/`, with CDN format and quality optimization at widths 480, 768, 1200,
   and 2048. If you enable Strict Transformations, authorize each of
   `c_limit,f_auto,q_auto,w_480`, `c_limit,f_auto,q_auto,w_768`,
   `c_limit,f_auto,q_auto,w_1200`, and `c_limit,f_auto,q_auto,w_2048`.
3. Set `CRON_SECRET` to a random value such as the output of `openssl rand -hex 32`.
   Schedule an HTTPS GET to `/api/gallery/cleanup` with the header
   `Authorization: Bearer <CRON_SECRET>`. On Vercel Hobby, add the `crons` property
   below alongside the existing settings in `vercel.json` for a daily run. Vercel
   supplies the authorization header automatically.

   ```json
   {
     "crons": [{ "path": "/api/gallery/cleanup", "schedule": "0 3 * * *" }]
   }
   ```

   The endpoint processes up to 20 due operations per call. A failed or interrupted upload is
   eligible for cleanup after one hour. A failed delete keeps its record and can be retried by
   the uploader or the cleanup job. Monitor the job for HTTP 503 responses and rerun it if there
   is a backlog:

   ```bash
   curl --fail-with-body -H "Authorization: Bearer ${CRON_SECRET}" \
     https://YOUR_SITE/api/gallery/cleanup
   ```

4. In a browser, upload a JPEG and a WebP. Check the Cloudinary Media Library and Firestore
   `photos` for `secureUrl`, `publicId`, and `ownerId`. In a separate browser profile, verify
   the photos appear without a delete button. Delete from the original profile and verify
   that both the asset and the Firestore record are removed.

The server verifies the Firebase token for guest uploads and deletions. It limits upload
attempts to 12 per anonymous account per hour and 120 across the gallery per 24-hour
window. The server decodes and re-encodes JPEG and WebP files under 10 MiB, then uploads them
with a signature generated on the server. The browser compresses before sending and targets
a maximum of 4 MiB to fit Vercel's default 4.5 MB body limit.

### Moving existing guest photos

Skip this if the gallery has no Firebase Storage uploads. Before disconnecting the old
bucket or moving to Spark, migrate each existing photo using trusted admin access:

1. Verify that the old document's `path` is the object's actual path under
   `gallery/<ownerId>/` in your bucket. Download the image from that path.
2. Upload it as a public image to the configured Cloudinary environment with public ID
   `anniversary-gallery/<Firestore photo document ID>`. In Cloudinary's dynamic folder mode,
   set the **public ID**, which is a separate field from the asset folder.
3. Update the existing Firestore document with Cloudinary's returned `secureUrl` and
   `publicId`. Keep its document ID, `ownerId`, dimensions, blur placeholder and `createdAt`.
   Once the new image and delete permissions are verified, remove the old `url` and `path`
   fields and retire the old Storage objects. Legacy records still render from their old URLs
   while those URLs work. Guest deletion is available when each record has been migrated.

For manual moderation, remove wishes through Firestore. For photos, destroy the matching
Cloudinary asset with CDN invalidation, then remove its Firestore document. Public delivery
and public Firestore reads are intentional. Anonymous accounts can be recreated, and the
public gallery can use up delivery and read quotas. Monitor Firebase and Cloudinary usage if
you keep the project on their free plans. Upload limits do not cap public reads or prevent
spam in the wishes form.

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
  api/gallery/          authenticated upload and delete routes, plus scheduled cleanup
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
firestore.rules, firebase.json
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
  server-generated 20px blur placeholder and responsive Cloudinary delivery.
- Firestore uses a **persistent IndexedDB cache**: returning visitors see wishes instantly.
- The wishes marquee is a pure CSS transform animation (compositor only) and pauses on
  hover/focus.

## Scripts

```bash
npm run dev     # development
npm run build   # production build (also type-checks)
npm run start   # serve the production build
npm run lint    # ESLint
npx tsc --noEmit # standalone type check
```

## Deploying

Use a Node.js Next.js host, such as Vercel. Set the variables in `.env.example` in the host's
environment and set `NEXT_PUBLIC_SITE_URL` to your deployed URL for share previews. Pick Node 24
for Firebase 13 and schedule the cleanup job before opening the gallery to guests.

On Vercel, `vercel.json` sets `NODE_OPTIONS=--experimental-require-module` for the
Node functions. Firebase Admin Auth loads the ESM package `jose` through
`jwks-rsa`'s CommonJS `require()`, which Vercel disables for ES modules by default.
If you manage `NODE_OPTIONS` in the Vercel dashboard, keep this flag in its value
and redeploy after changing it.

---

Courtesy of **Hincas Dev**.
