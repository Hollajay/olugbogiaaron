import { randomUUID } from "node:crypto";
import { FieldValue, Timestamp } from "firebase-admin/firestore";

import { COLLECTIONS } from "@/lib/firebase/config";

import { publicIdForVideo, uploadVideo } from "./cloudinary";
import { GalleryError, galleryDb } from "./gallery-auth";

const operations = () => galleryDb().collection("familyVideoOperations");
const videos = () => galleryDb().collection(COLLECTIONS.videos);

export async function addFamilyVideo(ownerId: string, file: Blob, name: string) {
  const existing = await videos().limit(2).get();
  if (existing.size >= 2) throw new GalleryError(409, "video-limit-reached");

  const id = randomUUID();
  const publicId = publicIdForVideo(id);
  const operation = operations().doc(id);
  const deadline = Date.now() + 60 * 60 * 1000;
  await operation.create({ kind: "upload", dueAt: Timestamp.fromMillis(deadline) });

  try {
    const secureUrl = await uploadVideo(publicId, file);
    await galleryDb().runTransaction(async (transaction) => {
      const currentVideos = await transaction.get(videos().limit(2));
      if (currentVideos.size >= 2) throw new GalleryError(409, "video-limit-reached");
      const pending = await transaction.get(operation);
      if (pending.get("kind") !== "upload" || Date.now() >= deadline) {
        throw new GalleryError(503, "gallery-unavailable");
      }
      transaction.create(videos().doc(id), {
        ownerId, publicId, secureUrl, name: name.slice(0, 120), ceremony: "white",
        createdAt: FieldValue.serverTimestamp(),
      });
      transaction.delete(operation);
    });
    return id;
  } catch (error) {
    // The cleanup job can reclaim an upload whose Firestore publication failed.
    throw error;
  }
}
