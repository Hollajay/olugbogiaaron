import "server-only";

import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";

export class GalleryError extends Error {
  constructor(readonly status: number, readonly code: string) {
    super(code);
  }
}

function adminApp() {
  const existing = getApps().find((app) => app.name === "gallery");
  if (existing) return existing;

  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID?.trim();
  const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL?.trim();
  const privateKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY?.trim()
    .replace(/^"([\s\S]*)"$/, "$1").replace(/\\r\\n|\\n/g, "\n");
  if (!projectId || !clientEmail || !privateKey) {
    console.error("[gallery] Missing Firebase Admin settings", {
      NEXT_PUBLIC_FIREBASE_PROJECT_ID: !projectId,
      FIREBASE_ADMIN_CLIENT_EMAIL: !clientEmail,
      FIREBASE_ADMIN_PRIVATE_KEY: !privateKey,
    });
    throw new GalleryError(503, "gallery-unavailable");
  }

  return initializeApp({
    projectId,
    credential: cert({ projectId, clientEmail, privateKey }),
  }, "gallery");
}

export function galleryDb() {
  return getFirestore(adminApp());
}

export async function guestUid(request: Request) {
  const token = request.headers.get("authorization")?.match(/^Bearer (\S{1,4096})$/i)?.[1];
  if (!token) throw new GalleryError(401, "unauthorized");

  const auth = getAuth(adminApp());
  const decoded = await auth.verifyIdToken(token, true).catch((error: unknown) => {
    const code = (error as { code?: string }).code;
    if (code && ["auth/argument-error", "auth/id-token-expired", "auth/id-token-revoked",
      "auth/invalid-id-token", "auth/user-disabled", "auth/user-not-found"].includes(code)) {
      throw new GalleryError(401, "unauthorized");
    }
    throw error;
  });
  if (decoded.firebase.sign_in_provider !== "anonymous") {
    throw new GalleryError(403, "unauthorized");
  }
  return decoded.uid;
}

export function galleryErrorResponse(error: unknown, stage = "gallery operation") {
  if (error instanceof GalleryError) {
    return Response.json({ code: error.code }, { status: error.status });
  }
  // Provider errors can contain credentials or request details.
  const code = (error as { code?: unknown } | null)?.code;
  const providerCode = typeof code === "number" && Number.isInteger(code)
    ? code
    : typeof code === "string" && /^(?:auth\/|app\/)[a-z-]{1,50}$/.test(code)
      ? code
      : undefined;
  console.error("[gallery] Server operation failed", { stage, providerCode });
  return Response.json({ code: "gallery-unavailable" }, { status: 503 });
}
