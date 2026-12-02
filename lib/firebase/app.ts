/**
 * Firebase bootstrap. Only ever loaded through dynamic `import()` from the
 * service modules, so the SDK stays out of the initial JavaScript bundle.
 */
import { getApp, getApps, initializeApp } from "firebase/app";
import {
  getAuth,
  onAuthStateChanged,
  signInAnonymously,
  type User,
} from "firebase/auth";
import {
  getFirestore,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  type Firestore,
} from "firebase/firestore";

import { firebaseConfig } from "./config";

export const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

function createFirestore(): Firestore {
  try {
    // IndexedDB cache: repeat visitors see wishes/photos instantly, then sync.
    return initializeFirestore(app, {
      localCache: persistentLocalCache({
        tabManager: persistentMultipleTabManager(),
      }),
    });
  } catch {
    // Already initialised (HMR) or IndexedDB unavailable (private mode).
    return getFirestore(app);
  }
}

export const db = createFirestore();
export const auth = getAuth(app);

let pendingSignIn: Promise<User> | null = null;

/**
 * Every guest gets a silent anonymous account. It persists on their device,
 * which is what lets them (and only them) delete the photos they uploaded.
 */
export async function ensureUser(): Promise<User> {
  await auth.authStateReady();
  if (auth.currentUser) return auth.currentUser;
  pendingSignIn ??= signInAnonymously(auth)
    .then((cred) => cred.user)
    .finally(() => {
      pendingSignIn = null;
    });
  return pendingSignIn;
}

export function watchUid(callback: (uid: string | null) => void) {
  return onAuthStateChanged(auth, (user) => callback(user?.uid ?? null));
}

export function toMillis(value: unknown): number {
  if (value && typeof value === "object" && "toMillis" in value) {
    return (value as { toMillis: () => number }).toMillis();
  }
  return typeof value === "number" ? value : 0;
}
