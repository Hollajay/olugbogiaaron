import { cn } from "@/lib/cn";
import type { Wish } from "@/lib/types";

const dateFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });

export function formatWishDate(ms: number) {
  return ms ? dateFormat.format(ms) : "Just now";
}

interface WishCardProps {
  wish: Wish;
  onSelect?: (wish: Wish) => void;
  /** Duplicate used only to make the marquee seamless. */
  decorative?: boolean;
  className?: string;
}

export function WishCard({ wish, onSelect, decorative, className }: WishCardProps) {
  return (
    <button
      type="button"
      onClick={() => onSelect?.(wish)}
      tabIndex={decorative ? -1 : undefined}
      aria-label={`Read the wish from ${wish.name}`}
      className={cn(
        "group relative flex h-full w-[19.5rem] shrink-0 flex-col overflow-hidden rounded-[1.75rem] bg-ivory-50 p-7 text-left text-wine-900 shadow-[0_24px_50px_-30px_rgb(0_0_0/0.8)] transition-transform duration-500 ease-luxe hover:-translate-y-1 sm:w-[22rem]",
        className,
      )}
    >
      <span aria-hidden="true" className="absolute inset-0 texture-lace opacity-40" />
      <span aria-hidden="true" className="relative font-display text-6xl leading-[0.6] text-coral-400">
        “
      </span>
      <p className="relative mt-3 line-clamp-6 flex-1 text-[1.08rem] leading-relaxed whitespace-pre-line text-wine-800">
        {wish.message}
      </p>
      <span className="relative mt-6 flex items-end justify-between gap-3 border-t border-wine-800/10 pt-4">
        <span className="min-w-0">
          <span className="block truncate font-caps text-[0.7rem] tracking-[0.2em] text-wine-900 uppercase">
            {wish.name}
          </span>
          {wish.relation && (
            <span className="mt-1 block text-sm text-coral-600 italic">{wish.relation}</span>
          )}
        </span>
        <span className="shrink-0 text-xs text-wine-500/80">{formatWishDate(wish.createdAt)}</span>
      </span>
    </button>
  );
}
