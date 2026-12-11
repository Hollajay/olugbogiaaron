import type { ImageLoaderProps } from "next/image";

const widths = [480, 768, 1200, 2048];

export function cloudinaryLoader({ src, width }: ImageLoaderProps) {
  const size = widths.find((candidate) => candidate >= width) ?? 2048;
  return src.replace("/image/upload/", `/image/upload/c_limit,f_auto,q_auto,w_${size}/`);
}
