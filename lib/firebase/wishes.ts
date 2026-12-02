import {
  addDoc,
  collection,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
} from "firebase/firestore";

import { type NewWish, type Wish, WISH_LIMITS } from "@/lib/types";

import { db, ensureUser, toMillis } from "./app";
import { COLLECTIONS, LIVE_LIMIT } from "./config";

const wishesRef = collection(db, COLLECTIONS.wishes);

export function subscribeToWishes(
  onData: (wishes: Wish[]) => void,
  onError: (error: Error) => void,
) {
  const q = query(wishesRef, orderBy("createdAt", "desc"), limit(LIVE_LIMIT));
  return onSnapshot(
    q,
    (snapshot) => {
      onData(
        snapshot.docs.map((doc) => {
          const data = doc.data({ serverTimestamps: "estimate" });
          return {
            id: doc.id,
            name: String(data.name ?? ""),
            message: String(data.message ?? ""),
            relation: typeof data.relation === "string" ? data.relation : null,
            createdAt: toMillis(data.createdAt),
          };
        }),
      );
    },
    onError,
  );
}

const clean = (value: string, max: number) =>
  value.replace(/\s+/g, " ").trim().slice(0, max);

export async function addWish(input: NewWish) {
  const user = await ensureUser();
  const name = clean(input.name, WISH_LIMITS.name);
  // Keep the guest's line breaks in the message, but collapse runs of blank lines.
  const message = input.message
    .replace(/\r\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
    .slice(0, WISH_LIMITS.message);
  const relation = input.relation
    ? clean(input.relation, WISH_LIMITS.relation)
    : "";

  await addDoc(wishesRef, {
    name,
    message,
    ...(relation ? { relation } : {}),
    ownerId: user.uid,
    createdAt: serverTimestamp(),
  });
}
