import type { VideoItem } from "./types";

function playbackUrl(url: string) {
  return url.replace("/video/upload/", "/video/upload/f_mp4,vc_h264,ac_aac,q_auto/");
}

export function VideoGalleryTile({ item }: { item: VideoItem }) {
  return (
    <figure className="group relative mb-3 break-inside-avoid overflow-hidden rounded-2xl bg-wine-950 shadow-[0_18px_40px_-28px_rgb(54_22_18/0.7)] sm:mb-4">
      <video
        className="max-h-[70svh] w-full object-contain"
        src={playbackUrl(item.video.url)}
        controls
        playsInline
        preload="metadata"
        aria-label={item.alt}
      />
      <figcaption className="px-4 py-3 font-caps text-[0.56rem] tracking-[0.2em] text-ivory-100/80 uppercase">
        {item.video.name}
      </figcaption>
    </figure>
  );
}
