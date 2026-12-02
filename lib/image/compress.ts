export interface CompressedImage {
  blob: Blob;
  width: number;
  height: number;
  /** ~20px wide JPEG data URL used as the blur-up placeholder. */
  blurDataUrl: string;
}

const MAX_EDGE = 2048;
const QUALITY = 0.82;
const MAX_INPUT_BYTES = 30 * 1024 * 1024;

export class ImageProcessingError extends Error {
  override name = "ImageProcessingError";
}

type Drawable = ImageBitmap | HTMLImageElement;

async function decode(file: File): Promise<Drawable> {
  if ("createImageBitmap" in window) {
    try {
      // `from-image` honours EXIF rotation from phone cameras.
      return await createImageBitmap(file, { imageOrientation: "from-image" });
    } catch {
      // Fall through to <img> decoding (older Safari, some formats).
    }
  }

  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.decoding = "async";
    img.src = url;
    await img.decode();
    return img;
  } catch {
    throw new ImageProcessingError(
      "This image format isn't supported by your browser. Try a JPG or PNG.",
    );
  } finally {
    URL.revokeObjectURL(url);
  }
}

function toBlob(canvas: HTMLCanvasElement, type: string, quality: number) {
  return new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));
}

export async function compressImage(file: File): Promise<CompressedImage> {
  if (!file.type.startsWith("image/")) {
    throw new ImageProcessingError("Only image files can be added to the gallery.");
  }
  if (file.size > MAX_INPUT_BYTES) {
    throw new ImageProcessingError("That photo is over 30 MB. Please choose a smaller one.");
  }

  const source = await decode(file);
  const srcW = "naturalWidth" in source ? source.naturalWidth : source.width;
  const srcH = "naturalHeight" in source ? source.naturalHeight : source.height;
  const scale = Math.min(1, MAX_EDGE / Math.max(srcW, srcH));
  const width = Math.max(1, Math.round(srcW * scale));
  const height = Math.max(1, Math.round(srcH * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new ImageProcessingError("Your browser couldn't process this image.");
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(source, 0, 0, width, height);

  // Prefer WebP; browsers that can't encode it silently return PNG, so check.
  let blob = await toBlob(canvas, "image/webp", QUALITY);
  if (!blob || blob.type !== "image/webp") {
    blob = await toBlob(canvas, "image/jpeg", QUALITY);
  }
  if (!blob) throw new ImageProcessingError("Your browser couldn't compress this image.");

  const tiny = document.createElement("canvas");
  tiny.width = 20;
  tiny.height = Math.max(1, Math.round((20 * height) / width));
  tiny.getContext("2d")?.drawImage(canvas, 0, 0, tiny.width, tiny.height);
  const blurDataUrl = tiny.toDataURL("image/jpeg", 0.6);

  if ("close" in source) source.close();

  return { blob, width, height, blurDataUrl };
}
