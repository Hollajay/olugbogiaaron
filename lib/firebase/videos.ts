import { collection, limit, onSnapshot, orderBy, query } from "firebase/firestore";

import type { FamilyVideo } from "@/lib/types";

import { db, ensureUser, toMillis } from "./app";
import { COLLECTIONS } from "./config";

const videosRef = collection(db, COLLECTIONS.videos);

export function subscribeToFamilyVideos(onData: (videos: FamilyVideo[]) => void, onError: (error: Error) => void) {
  const q = query(videosRef, orderBy("createdAt", "desc"), limit(2));
  return onSnapshot(q, (snapshot) => {
    onData(snapshot.docs.map((d) => {
      const data = d.data({ serverTimestamps: "estimate" });
      return {
        id: d.id,
        url: String(data.secureUrl ?? ""),
        publicId: typeof data.publicId === "string" ? data.publicId : null,
        ownerId: String(data.ownerId ?? ""),
        name: String(data.name ?? "Family video"),
        ceremony: "white" as const,
        createdAt: toMillis(data.createdAt),
      };
    }).filter((video) => video.url));
  }, onError);
}

export async function uploadFamilyVideo(file: File, onProgress: (fraction: number) => void) {
  const user = await ensureUser();
  const token = await user.getIdToken();
  const request = new XMLHttpRequest();
  await new Promise<void>((resolve, reject) => {
    request.open("POST", "/api/family/videos");
    request.setRequestHeader("Authorization", `Bearer ${token}`);
    request.setRequestHeader("Content-Type", file.type);
    request.setRequestHeader("X-Video-Name", file.name);
    request.responseType = "json";
    request.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress(event.loaded / event.total);
    };
    request.onload = () => request.status === 201 ? resolve() : reject(new Error(request.response?.code ?? "video-upload-failed"));
    request.onerror = request.ontimeout = () => reject(new Error("network"));
    request.timeout = 900_000;
    request.send(file);
  });
}
