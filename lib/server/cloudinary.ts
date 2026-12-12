import { createHash } from "node:crypto";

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
) {
  const { cloudName, apiKey, apiSecret } = cloudinaryConfig();
  const params: Record<string, string> = { ...fields, timestamp: String(Math.floor(Date.now() / 1000)) };
  const payload = Object.keys(params).sort().map((key) => `${key}=${params[key]}`).join("&");
  const signature = createHash("sha256").update(payload + apiSecret).digest("hex");

  const body = new FormData();
  for (const [key, value] of Object.entries(params)) body.set(key, value);
  body.set("api_key", apiKey);
  body.set("signature", signature);
  if (file) body.set("file", file, file.type === "image/jpeg" ? "photo.jpg" : "photo.webp");

  const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/${action}`, {
    method: "POST",
    body,
    signal: AbortSignal.timeout(15_000),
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
