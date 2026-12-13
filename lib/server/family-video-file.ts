import { GalleryError } from "./gallery-auth";

const MAX_BYTES = 500 * 1024 * 1024;
const TYPES = new Set(["video/mp4", "video/webm", "video/quicktime"]);

export function videoType(request: Request) {
  const type = request.headers.get("content-type")?.split(";", 1)[0] ?? "";
  if (!TYPES.has(type)) throw new GalleryError(415, "invalid-video");
  const length = Number(request.headers.get("content-length"));
  if (Number.isFinite(length) && length >= MAX_BYTES) throw new GalleryError(413, "video-too-large");
  return type;
}

export async function validatedVideo(request: Request, type: string) {
  const reader = request.body?.getReader();
  if (!reader) throw new GalleryError(400, "invalid-video");
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size >= MAX_BYTES) {
        void reader.cancel().catch(() => undefined);
        throw new GalleryError(413, "video-too-large");
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  return new Blob(chunks as BlobPart[], { type });
}
