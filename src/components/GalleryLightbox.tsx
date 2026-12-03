import { ChevronLeft, ChevronRight, Maximize2, Minimize2, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useState } from "react";
import { pauseSmoothScroll, resumeSmoothScroll } from "@/lib/smoothScroll";

interface GalleryLightboxProps {
  isOpen: boolean;
  images: string[];
  currentIndex: number;
  projectTitle: string;
  onClose: () => void;
  onIndexChange: (idx: number) => void;
}

export function GalleryLightbox({
  isOpen,
  images,
  currentIndex,
  projectTitle,
  onClose,
  onIndexChange,
}: GalleryLightboxProps) {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const total = images.length;
  const activeSrc = images[currentIndex] || "";

  const goPrev = useCallback(() => {
    if (total <= 1) return;
    onIndexChange((currentIndex - 1 + total) % total);
  }, [currentIndex, total, onIndexChange]);

  const goNext = useCallback(() => {
    if (total <= 1) return;
    onIndexChange((currentIndex + 1) % total);
  }, [currentIndex, total, onIndexChange]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowLeft") goPrev();
      else if (e.key === "ArrowRight" || e.key === " ") {
        e.preventDefault();
        goNext();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, goPrev, goNext, onClose]);

  useEffect(() => {
    if (!isOpen) {
      resumeSmoothScroll("gallery-lightbox");
      return;
    }
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    pauseSmoothScroll("gallery-lightbox");
    return () => {
      document.body.style.overflow = prevOverflow;
      resumeSmoothScroll("gallery-lightbox");
    };
  }, [isOpen]);

  const toggleFullscreen = () => {
    if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
      setIsFullscreen(false);
    } else {
      document.documentElement.requestFullscreen?.().catch(() => {});
      setIsFullscreen(true);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          id="gallery-lightbox"
          data-lenis-prevent
          role="dialog"
          aria-modal="true"
          aria-label={`${projectTitle} Visual Gallery Lightbox`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-500 bg-black/95 backdrop-blur-md flex flex-col justify-between text-white selection:bg-white selection:text-black select-none"
        >
          <div className="w-full flex items-center justify-between p-4 sm:p-6 z-20 bg-gradient-to-b from-black/80 to-transparent">
            <div className="flex items-center gap-3">
              <span className="text-xs sm:text-sm font-semibold tracking-tight uppercase font-mono text-[#E0E0E0]">
                {projectTitle}
              </span>
              <span className="text-white/30">•</span>
              <span className="text-xs font-mono tabular-nums text-[#A0A0A0]">
                {String(currentIndex + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleFullscreen}
                className="p-2 rounded-full hover:bg-white/10 text-white/70 hover:text-white transition-colors cursor-pointer"
                title={isFullscreen ? "Exit Fullscreen" : "View Fullscreen"}
                aria-label="Toggle Fullscreen"
              >
                {isFullscreen ? <Minimize2 className="w-5 h-5" /> : <Maximize2 className="w-5 h-5" />}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-full hover:bg-white/10 text-white/70 hover:text-white transition-colors cursor-pointer"
                title="Close (Esc)"
                aria-label="Close Lightbox"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
          </div>

          <div className="relative flex-1 w-full flex items-center justify-center p-4 sm:p-8 md:p-12 overflow-hidden">
            {total > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  goPrev();
                }}
                className="absolute left-3 sm:left-6 md:left-10 z-30 p-3 sm:p-4 rounded-full bg-black/40 hover:bg-white/20 text-white/80 hover:text-white backdrop-blur-sm border border-white/10 transition-all active:scale-95 cursor-pointer"
                title="Previous Image (Left Arrow)"
                aria-label="Previous Image"
              >
                <ChevronLeft className="w-6 h-6 sm:w-7 sm:h-7" />
              </button>
            )}

            <AnimatePresence mode="wait">
              <motion.div
                key={activeSrc}
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                className="relative max-w-full max-h-full flex items-center justify-center"
                onClick={(e) => e.stopPropagation()}
              >
                <img
                  src={activeSrc}
                  alt={`${projectTitle} — artifact ${currentIndex + 1}`}
                  referrerPolicy="no-referrer"
                  className="max-w-[92vw] max-h-[78vh] object-contain rounded-xs shadow-2xl border border-white/10"
                />
              </motion.div>
            </AnimatePresence>

            {total > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  goNext();
                }}
                className="absolute right-3 sm:right-6 md:right-10 z-30 p-3 sm:p-4 rounded-full bg-black/40 hover:bg-white/20 text-white/80 hover:text-white backdrop-blur-sm border border-white/10 transition-all active:scale-95 cursor-pointer"
                title="Next Image (Right Arrow / Space)"
                aria-label="Next Image"
              >
                <ChevronRight className="w-6 h-6 sm:w-7 sm:h-7" />
              </button>
            )}
          </div>

          <div className="w-full p-4 sm:p-6 z-20 bg-gradient-to-t from-black/90 to-transparent flex flex-col items-center gap-2">
            {total > 1 && (
              <div className="flex items-center gap-2 sm:gap-3 overflow-x-auto max-w-full py-1 px-4 scrollbar-none">
                {images.map((src, idx) => (
                  <button
                    key={`${src}-${idx}`}
                    type="button"
                    onClick={() => onIndexChange(idx)}
                    className={`relative shrink-0 w-12 h-9 sm:w-16 sm:h-12 rounded-xs overflow-hidden border transition-all cursor-pointer ${
                      idx === currentIndex
                        ? "border-white scale-105 opacity-100 ring-2 ring-white/40"
                        : "border-white/20 opacity-40 hover:opacity-80"
                    }`}
                  >
                    <img
                      src={src}
                      alt={`Thumbnail ${idx + 1}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
