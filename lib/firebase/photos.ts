import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
} from "firebase/firestore";
import {
  deleteObject,
  getDownloadURL,
  getStorage,
  ref,
  uploadBytesResumable,
} from "firebase/storage";

import { compressImage } from "@/lib/image/compress";
import type { GuestPhoto } from "@/lib/types";

import { app, db, ensureUser, toMillis } from "./app";
import { COLLECTIONS, LIVE_LIMIT } from "./config";

const storage = getStorage(app);
const photosRef = collection(db, COLLECTIONS.photos);

export function subscribeToPhotos(
  onData: (photos: GuestPhoto[]) => void,
  onError: (error: Error) => void,
) {
  const q = query(photosRef, orderBy("createdAt", "desc"), limit(LIVE_LIMIT));
  return onSnapshot(
    q,
    (snapshot) => {
      onData(
        snapshot.docs.map((d) => {
          const data = d.data({ serverTimestamps: "estimate" });
          return {
            id: d.id,
            url: String(data.url),
            path: String(data.path),
            width: Number(data.width) || 1200,
            height: Number(data.height) || 1600,
            blurDataUrl: typeof data.blurDataUrl === "string" ? data.blurDataUrl : "",
            ownerId: String(data.ownerId),
            createdAt: toMillis(data.createdAt),
          };
        }),
      );
    },
    onError,
  );
}

const randomId = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID().slice(0, 8)
    : Math.random().toString(36).slice(2, 10);

/**
 * Compresses in the browser (max 2048px, WebP), uploads to Storage under the
 * guest's own folder, then records it in Firestore. If the Firestore write
 * fails the uploaded object is removed so nothing is orphaned.
 */
export async function uploadPhoto(
  file: File,
  onProgress: (fraction: number) => void,
) {
  const [user, image] = await Promise.all([ensureUser(), compressImage(file)]);

  const ext = image.blob.type === "image/webp" ? "webp" : "jpg";
  const path = `gallery/${user.uid}/${Date.now()}-${randomId()}.${ext}`;
  const objectRef = ref(storage, path);

  const task = uploadBytesResumable(objectRef, image.blob, {
    contentType: image.blob.type,
    cacheControl: "public, max-age=31536000, immutable",
  });

  await new Promise<void>((resolve, reject) => {
    task.on(
      "state_changed",
      (snap) => onProgress(snap.totalBytes ? snap.bytesTransferred / snap.totalBytes : 0),
      reject,
      () => resolve(),
    );
  });

  const url = await getDownloadURL(objectRef);

  try {
    await addDoc(photosRef, {
      url,
      path,
      width: image.width,
      height: image.height,
      blurDataUrl: image.blurDataUrl,
      ownerId: user.uid,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    await deleteObject(objectRef).catch(() => undefined);
    throw error;
  }
}

/** Removes the record first (instant UI update), then the file. */
export async function deletePhoto(photo: Pick<GuestPhoto, "id" | "path">) {
  await deleteDoc(doc(db, COLLECTIONS.photos, photo.id));
  await deleteObject(ref(storage, photo.path)).catch((error: unknown) => {
    // The record is gone, so the guest sees the photo removed. A leftover file
    // is harmless and can be cleaned up from the console.
    console.warn("[gallery] Storage cleanup failed", error);
  });
}
