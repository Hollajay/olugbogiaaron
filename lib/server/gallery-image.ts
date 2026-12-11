import sharp from "sharp";

import { GalleryError } from "./gallery-auth";

const MAX_BYTES = 10 * 1024 * 1024;
const MAX_EDGE = 2048;

export function imageType(request: Request) {
  const type = request.headers.get("content-type");
  if (type !== "image/jpeg" && type !== "image/webp") throw new GalleryError(415, "invalid-image");
  if (Number(request.headers.get("content-length")) >= MAX_BYTES) {
    throw new GalleryError(413, "image-too-large");
  }
  return type;
}

async function readImageBody(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) throw new GalleryError(400, "invalid-image");

  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size >= MAX_BYTES) {
        void reader.cancel().catch(() => undefined);
        throw new GalleryError(413, "image-too-large");
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  return Buffer.concat(chunks, size);
}

export async function validatedImage(request: Request, type: "image/jpeg" | "image/webp") {
  const input = await readImageBody(request);
  const isJpeg = input.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]));
  const isWebP = input.toString("ascii", 0, 4) === "RIFF"
    && input.toString("ascii", 8, 12) === "WEBP";
  if (type === "image/jpeg" ? !isJpeg : !isWebP) {
    throw new GalleryError(415, "invalid-image");
  }

  try {
    const image = sharp(input, { limitInputPixels: MAX_EDGE ** 2, failOn: "warning" });
    const metadata = await image.metadata();
    const format = type === "image/webp" ? "webp" : "jpeg";
    if (metadata.format !== format || (metadata.pages ?? 1) !== 1
      || !metadata.width || !metadata.height || Math.max(metadata.width, metadata.height) > MAX_EDGE) {
      throw new GalleryError(415, "invalid-image");
    }

    // Full decode and re-encode strips metadata, trailing bytes, and other non-image payloads.
    const { data, info } = await image.rotate().toFormat(format, { quality: 90 })
      .toBuffer({ resolveWithObject: true });
    if (data.byteLength >= MAX_BYTES) throw new GalleryError(413, "image-too-large");
    const blur = await sharp(data).resize(20, 20, { fit: "inside" }).jpeg({ quality: 60 }).toBuffer();
    return {
      file: new Blob([new Uint8Array(data)], { type }),
      width: info.width,
      height: info.height,
      blurDataUrl: `data:image/jpeg;base64,${blur.toString("base64")}`,
    };
  } catch (error) {
    if (error instanceof GalleryError) throw error;
    throw new GalleryError(415, "invalid-image");
  }
}
