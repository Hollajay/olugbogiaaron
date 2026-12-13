/**
 * Public Firebase web config. These values are safe to ship to the browser;
 * access is enforced by `firestore.rules` and authenticated gallery routes.
 *
 * Each `process.env.NEXT_PUBLIC_*` must be referenced literally so Next.js
 * can inline it at build time.
 */
export const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey &&
    firebaseConfig.projectId &&
    firebaseConfig.appId,
);

export const COLLECTIONS = {
  wishes: "wishes",
  photos: "photos",
  videos: "videos",
} as const;

/** Max documents streamed to the client per collection. */
export const LIVE_LIMIT = 300;
