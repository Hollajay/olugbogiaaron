import { collection, limit, onSnapshot, orderBy, query } from "firebase/firestore";

import { compressImage } from "@/lib/image/compress";
import type { GuestPhoto } from "@/lib/types";

import { db, ensureUser, toMillis } from "./app";
import { COLLECTIONS, LIVE_LIMIT } from "./config";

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
            url: String(data.secureUrl ?? data.url),
            publicId: typeof data.publicId === "string" ? data.publicId : null,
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

class PhotoRequestError extends Error {
  constructor(readonly code: string) {
    super(code);
  }
}

async function authHeader() {
  const user = await ensureUser();
  return `Bearer ${await user.getIdToken()}`;
}

export async function uploadPhoto(file: File, onProgress: (fraction: number) => void) {
  const [authorization, image] = await Promise.all([authHeader(), compressImage(file)]);
  await new Promise<void>((resolve, reject) => {
    const request = new XMLHttpRequest();
    request.open("POST", "/api/gallery/photos");
    request.setRequestHeader("Authorization", authorization);
    request.setRequestHeader("Content-Type", image.type);
    request.responseType = "json";
    request.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress(0.95 * event.loaded / event.total);
    };
    request.onload = () => {
      if (request.status === 201) resolve();
      else reject(new PhotoRequestError(request.response?.code ?? (
        request.status === 413 ? "image-too-large" : "gallery-unavailable"
      )));
    };
    request.onerror = request.ontimeout = () => reject(new PhotoRequestError("network"));
    request.timeout = 90_000;
    request.send(image);
  });
}

export async function deletePhoto({ id }: Pick<GuestPhoto, "id">) {
  const response = await fetch(`/api/gallery/photos/${encodeURIComponent(id)}`, {
    method: "DELETE",
    headers: { Authorization: await authHeader() },
  });
  if (!response.ok) throw new PhotoRequestError("delete-failed");
}
