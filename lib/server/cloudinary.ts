import { createHash, randomUUID } from "node:crypto";

import { GalleryError } from "./gallery-auth";

export function publicIdForPhoto(id: string) {
  return `anniversary-gallery/${id}`;
}

export function cloudinaryConfig() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();
  const validCloudName = cloudName && /^[\w-]+$/.test(cloudName);
  if (!cloudName || !validCloudName || !apiKey || !apiSecret) {
    console.error("[gallery] Missing or invalid Cloudinary settings", {
      CLOUDINARY_CLOUD_NAME: !validCloudName,
      CLOUDINARY_API_KEY: !apiKey,
      CLOUDINARY_API_SECRET: !apiSecret,
    });
    throw new GalleryError(503, "gallery-unavailable");
  }
  return { cloudName, apiKey, apiSecret };
}

async function signedRequest(
  action: "upload" | "destroy",
  fields: Record<string, string>,
  file?: Blob,
  resourceType: "image" | "video" = "image",
) {
  const { cloudName, apiKey, apiSecret } = cloudinaryConfig();
  const params: Record<string, string> = { ...fields, timestamp: String(Math.floor(Date.now() / 1000)) };
  const payload = Object.keys(params).sort().map((key) => `${key}=${params[key]}`).join("&");
  const signature = createHash("sha256").update(payload + apiSecret).digest("hex");

  const body = new FormData();
  for (const [key, value] of Object.entries(params)) body.set(key, value);
  body.set("api_key", apiKey);
  body.set("signature", signature);
  if (file) body.set("file", file, file.type.startsWith("video/") ? "family-video" : file.type === "image/jpeg" ? "photo.jpg" : "photo.webp");

  const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/${resourceType}/${action}`, {
    method: "POST",
    body,
    signal: AbortSignal.timeout(resourceType === "video" ? 900_000 : 15_000),
    redirect: "error",
  });
  if (!response.ok) {
    let reason: string | undefined;
    if (response.status === 401) {
      const result = await response.json().catch(() => null);
      const message = result?.error?.message;
      reason = "check the Cloudinary cloud name, API key and API secret";
      if (typeof message === "string") {
        if (/(?:invalid|unknown) cloud/i.test(message)) reason = "check CLOUDINARY_CLOUD_NAME";
        else if (/(?:invalid|unknown) api key/i.test(message)) reason = "check CLOUDINARY_API_KEY";
        else if (/invalid signature/i.test(message)) reason = "check the API secret and request signature";
      }
    }
    console.error(`[gallery] Cloudinary ${action} failed (${response.status})`, { reason });
    throw new GalleryError(502, "cloudinary-unavailable");
  }
  return response.json();
}

export async function uploadImage(publicId: string, file: Blob) {
  const result = await signedRequest("upload", { public_id: publicId, overwrite: "false" }, file);
  const { cloudName } = cloudinaryConfig();
  const { secure_url: secureUrl, public_id: uploadedId, version, format } = result;
  if (uploadedId !== publicId || !Number.isSafeInteger(version) || !["jpg", "webp"].includes(format)
    || secureUrl !== `https://res.cloudinary.com/${cloudName}/image/upload/v${version}/${publicId}.${format}`) {
    throw new GalleryError(502, "cloudinary-unavailable");
  }
  return secureUrl as string;
}

export async function destroyImage(publicId: string) {
  const { result } = await signedRequest("destroy", { public_id: publicId, invalidate: "true" });
  if (result !== "ok" && result !== "not found") {
    throw new GalleryError(502, "cloudinary-unavailable");
  }
}

export function publicIdForVideo(id: string) {
  return `anniversary-family-videos/${id}`;
}

export async function uploadVideo(publicId: string, file: Blob) {
  const result = file.size > 100 * 1024 * 1024
    ? await uploadVideoInChunks(publicId, file)
    : await signedRequest("upload", { public_id: publicId, overwrite: "false" }, file, "video");
  const { cloudName } = cloudinaryConfig();
  const { secure_url: secureUrl, public_id: uploadedId, version, format } = result;
  if (uploadedId !== publicId || !Number.isSafeInteger(version) || !["mp4", "webm", "mov"].includes(format)
    || typeof secureUrl !== "string" || !secureUrl.startsWith(`https://res.cloudinary.com/${cloudName}/video/upload/`)) {
    throw new GalleryError(502, "gallery-unavailable");
  }
  return secureUrl as string;
}

/** Cloudinary requires chunked uploads for videos larger than 100 MB. */
async function uploadVideoInChunks(publicId: string, file: Blob) {
  const { cloudName, apiKey, apiSecret } = cloudinaryConfig();
  const chunkSize = 20 * 1024 * 1024;
  const uploadId = randomUUID();
  let result: Record<string, unknown> | null = null;

  for (let start = 0; start < file.size; start += chunkSize) {
    const end = Math.min(start + chunkSize, file.size) - 1;
    const params = {
      public_id: publicId,
      overwrite: "false",
      timestamp: String(Math.floor(Date.now() / 1000)),
    };
    const payload = Object.keys(params).sort().map((key) => `${key}=${params[key as keyof typeof params]}`).join("&");
    const body = new FormData();
    body.set("api_key", apiKey);
    body.set("signature", createHash("sha256").update(payload + apiSecret).digest("hex"));
    body.set("public_id", publicId);
    body.set("overwrite", "false");
    body.set("timestamp", params.timestamp);
    body.set("file", file.slice(start, end + 1), "family-video");

    const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/video/upload`, {
      method: "POST",
      headers: {
        "X-Unique-Upload-Id": uploadId,
        "Content-Range": `bytes ${start}-${end}/${file.size}`,
      },
      body,
      signal: AbortSignal.timeout(300_000),
      redirect: "error",
    });
    if (!response.ok) throw new GalleryError(502, "cloudinary-unavailable");
    const chunkResult = await response.json() as Record<string, unknown>;
    if (end === file.size - 1) result = chunkResult;
  }

  if (!result) throw new GalleryError(502, "cloudinary-unavailable");
  return result;
}
