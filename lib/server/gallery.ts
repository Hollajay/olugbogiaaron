import { createHash, randomUUID } from "node:crypto";
import { FieldValue, Timestamp } from "firebase-admin/firestore";

import { COLLECTIONS } from "@/lib/firebase/config";

import { destroyImage, publicIdForPhoto, uploadImage } from "./cloudinary";
import { GalleryError, galleryDb } from "./gallery-auth";

const HOUR = 60 * 60 * 1000;
const operations = () => galleryDb().collection("galleryOperations");
const photos = () => galleryDb().collection(COLLECTIONS.photos);

export async function limitUploads(uid: string) {
  const db = galleryDb();
  const limits = db.collection("galleryRateLimits");
  const guest = limits.doc(createHash("sha256").update(uid).digest("hex"));
  const global = limits.doc("global");
  await db.runTransaction(async (transaction) => {
    const snapshots = await transaction.getAll(guest, global);
    const now = Date.now();
    const windows = [{ duration: HOUR, limit: 12 }, { duration: 24 * HOUR, limit: 120 }];

    for (const [index, snapshot] of snapshots.entries()) {
      const { duration, limit } = windows[index];
      const current = snapshot.data();
      const active = current && current.resetAt.toMillis() > now;
      const count = active ? current.count : 0;
      if (count >= limit) throw new GalleryError(429, "upload-rate-limit");
      transaction.set(snapshot.ref, {
        count: count + 1,
        resetAt: active ? current.resetAt : Timestamp.fromMillis(now + duration),
      });
    }
  });
}

export async function addPhoto(
  ownerId: string,
  { file, ...image }: { file: Blob; width: number; height: number; blurDataUrl: string },
) {
  const id = randomUUID();
  const publicId = publicIdForPhoto(id);
  const operation = operations().doc(id);
  const deadline = Date.now() + HOUR;
  await operation.create({ kind: "upload", dueAt: Timestamp.fromMillis(deadline) });

  const secureUrl = await uploadImage(publicId, file);
  await galleryDb().runTransaction(async (transaction) => {
    const pending = await transaction.get(operation);
    if (pending.get("kind") !== "upload" || Date.now() >= deadline) {
      throw new GalleryError(503, "gallery-unavailable");
    }
    transaction.create(photos().doc(id), {
      ...image, ownerId, publicId, secureUrl, createdAt: FieldValue.serverTimestamp(),
    });
    transaction.delete(operation);
  });
  return id;
}

export async function removePhoto(id: string, uid: string) {
  if (!/^(?:[a-zA-Z0-9]{20}|[a-f0-9-]{36})$/.test(id)) {
    throw new GalleryError(404, "photo-not-found");
  }

  const operation = operations().doc(id);
  const photo = photos().doc(id);
  const exists = await galleryDb().runTransaction(async (transaction) => {
    const snapshot = await transaction.get(photo);
    if (!snapshot.exists) return false;
    if (snapshot.get("ownerId") !== uid) throw new GalleryError(404, "photo-not-found");
    if (snapshot.get("publicId") !== publicIdForPhoto(id)) {
      throw new GalleryError(409, "photo-migration-required");
    }

    const pending = await transaction.get(operation);
    if (!pending.exists) {
      // Leave time for the foreground deletion before the cleanup route retries it.
      transaction.create(operation, { kind: "delete", dueAt: Timestamp.fromMillis(Date.now() + 60_000) });
    }
    return true;
  });

  if (exists) await finishRemoval(id, "delete");
}

async function finishRemoval(id: string, kind: "orphan" | "delete") {
  await destroyImage(publicIdForPhoto(id));
  const batch = galleryDb().batch();
  if (kind === "delete") batch.delete(photos().doc(id));
  batch.delete(operations().doc(id));
  await batch.commit();
}

export async function cleanGallery() {
  const pending = await operations().where("dueAt", "<=", Timestamp.now())
    .orderBy("dueAt").limit(20).get();
  const results = await Promise.allSettled(pending.docs.map(async (operation) => {
    try {
      const kind = await galleryDb().runTransaction(async (transaction) => {
        const current = await transaction.get(operation.ref);
        if (!current.exists || current.get("dueAt").toMillis() > Date.now()) return null;

        const kind = current.get("kind");
        // Claim abandoned uploads before destroying them. Publication checks the same document.
        if (kind === "upload") transaction.update(current.ref, { kind: "orphan" });
        return kind === "delete" ? "delete" : "orphan";
      });
      if (kind) await finishRemoval(operation.id, kind);
    } catch (error) {
      // Move failures behind other due work without recreating a completed operation.
      await operation.ref.update({ dueAt: Timestamp.fromMillis(Date.now() + HOUR) });
      throw error;
    }
  }));
  const failed = results.filter((result) => result.status === "rejected").length;
  if (failed) console.error(`[gallery] ${failed} cleanup operations failed`);
  return { processed: pending.size, failed };
}
