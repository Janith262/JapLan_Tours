import { useEffect } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { useLanguage } from "@/context/useLanguage";
import type { MemoryPhoto } from "@/lib/memories";

interface MemoryLightboxProps {
  photos: MemoryPhoto[];
  index: number | null;
  onIndexChange: (index: number | null) => void;
}

// Full-screen photo viewer with previous/next navigation (buttons + arrow keys)
const MemoryLightbox = ({ photos, index, onIndexChange }: MemoryLightboxProps) => {
  const { t, language } = useLanguage();
  const open = index !== null && photos.length > 0;
  const photo = open ? photos[index] : null;

  const go = (step: number) => {
    if (index === null) return;
    onIndexChange((index + step + photos.length) % photos.length);
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  // Warm the cache for the neighbours so next/previous feel instant
  useEffect(() => {
    if (index === null) return;
    [1, -1].forEach((step) => {
      const next = photos[(index + step + photos.length) % photos.length];
      if (next) new Image().src = next.src;
    });
  }, [index, photos]);

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onIndexChange(null)}>
      <DialogContent className="max-w-6xl w-[calc(100vw-1rem)] p-0 border-none bg-transparent shadow-none [&>button]:hidden">
        <DialogTitle className="sr-only">{photo ? photo.caption[language] : ""}</DialogTitle>
        {photo && (
          <div className="relative flex flex-col items-center">
            <button
              type="button"
              onClick={() => onIndexChange(null)}
              aria-label={t("memories.close")}
              className="absolute -top-12 right-0 z-50 p-2 text-white bg-black/50 rounded-full hover:bg-black/70 transition-colors focus:outline-none focus:ring-2 focus:ring-accent"
            >
              <X size={24} />
            </button>

            <img
              key={photo.id}
              src={photo.src}
              alt={photo.caption[language]}
              width={photo.width}
              height={photo.height}
              className="max-h-[78vh] w-auto max-w-full object-contain rounded-lg animate-in fade-in duration-300"
            />

            {photos.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => go(-1)}
                  aria-label={t("memories.prev")}
                  className="absolute left-2 md:-left-14 top-1/2 -translate-y-1/2 p-2 md:p-3 rounded-full bg-black/50 text-white hover:bg-accent hover:text-accent-foreground transition-colors focus:outline-none focus:ring-2 focus:ring-accent"
                >
                  <ChevronLeft size={26} />
                </button>
                <button
                  type="button"
                  onClick={() => go(1)}
                  aria-label={t("memories.next")}
                  className="absolute right-2 md:-right-14 top-1/2 -translate-y-1/2 p-2 md:p-3 rounded-full bg-black/50 text-white hover:bg-accent hover:text-accent-foreground transition-colors focus:outline-none focus:ring-2 focus:ring-accent"
                >
                  <ChevronRight size={26} />
                </button>
              </>
            )}

            <div className="mt-4 flex items-center gap-4 text-white">
              <p className="font-serif text-lg">{photo.caption[language]}</p>
              <span className="text-sm text-white/60 tabular-nums">
                {index! + 1} / {photos.length}
              </span>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default MemoryLightbox;
