import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import {
  getTransitionMeta,
  navigateImmediate,
  setTransitionActive,
  type ImageTransitionDetail,
  type NavigateOptions,
} from "@/lib/router";
import { getLenis, pauseSmoothScroll, resumeSmoothScroll } from "@/lib/smoothScroll";
import { getThemeInverted } from "@/lib/theme";

interface TransitionDetail {
  targetPath: string;
  title?: string;
  subtitle?: string;
  category?: string;
  options?: NavigateOptions;
}

export function PageTransitionOverlay() {
  const [visible, setVisible] = useState(false);
  const [phase, setPhase] = useState<"idle" | "enter" | "exit">("idle");
  const [meta, setMeta] = useState<{ title: string; subtitle: string; category?: string }>({
    title: "SOLOMON",
    subtitle: "VISUAL DESIGNER",
    category: "Brand Identity • Digital Systems",
  });

  const [imageFlip, setImageFlip] = useState<ImageTransitionDetail | null>(null);

  const backdropRef = useRef<HTMLDivElement | null>(null);
  const cloneWrapRef = useRef<HTMLDivElement | null>(null);
  const enterTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const holdTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const exitTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const anyTransitionOpen = visible || Boolean(imageFlip);

  useEffect(() => {
    if (anyTransitionOpen) {
      pauseSmoothScroll("page-transition");
    } else {
      resumeSmoothScroll("page-transition");
      window.dispatchEvent(new CustomEvent("page-transition-complete"));
    }
    return () => resumeSmoothScroll("page-transition");
  }, [anyTransitionOpen]);

  useEffect(() => {
    return () => {
      if (enterTimerRef.current) clearTimeout(enterTimerRef.current);
      if (holdTimerRef.current) clearTimeout(holdTimerRef.current);
      if (exitTimerRef.current) clearTimeout(exitTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const onTrigger = (event: Event) => {
      const detail = (event as CustomEvent<TransitionDetail>).detail;
      if (!detail) return;
      if (enterTimerRef.current) clearTimeout(enterTimerRef.current);
      if (holdTimerRef.current) clearTimeout(holdTimerRef.current);
      if (exitTimerRef.current) clearTimeout(exitTimerRef.current);

      setTransitionActive(true);
      setMeta({
        title: detail.title || "SOLOMON",
        subtitle: detail.subtitle || "PORTFOLIO // INDEX",
        category: detail.category,
      });
      setVisible(true);
      setPhase("enter");

      enterTimerRef.current = setTimeout(() => {
        navigateImmediate(detail.targetPath, detail.options);
        holdTimerRef.current = setTimeout(() => {
          setPhase("exit");
          exitTimerRef.current = setTimeout(() => {
            setVisible(false);
            setPhase("idle");
            setTransitionActive(false);
          }, 420);
        }, 70);
      }, 400);
    };

    const onPopTransition = () => {
      const info = getTransitionMeta(window.location.pathname);
      setMeta({ title: info.title, subtitle: info.subtitle, category: info.category });
      setVisible(true);
      setPhase("enter");

      setTimeout(() => {
        window.scrollTo({ top: 0, left: 0, behavior: "instant" });
        getLenis()?.scrollTo(0, { immediate: true });
        setPhase("exit");
        setTimeout(() => {
          setVisible(false);
          setPhase("idle");
          setTransitionActive(false);
        }, 420);
      }, 340);
    };

    const onImageFlip = (event: Event) => {
      const detail = (event as CustomEvent<ImageTransitionDetail>).detail;
      if (!detail) return;
      setTransitionActive(true);
      setImageFlip(detail);
    };

    window.addEventListener("trigger-page-transition", onTrigger);
    window.addEventListener("popstate-transition", onPopTransition);
    window.addEventListener("trigger-image-flip-transition", onImageFlip);
    return () => {
      window.removeEventListener("trigger-page-transition", onTrigger);
      window.removeEventListener("popstate-transition", onPopTransition);
      window.removeEventListener("trigger-image-flip-transition", onImageFlip);
    };
  }, []);

  useEffect(() => {
    if (!imageFlip) return;

    let cancelled = false;
    let hiddenTargetEl: HTMLElement | null = null;
    const backdrop = backdropRef.current;
    const cloneWrap = cloneWrapRef.current;

    const finish = () => {
      if (hiddenTargetEl) {
        hiddenTargetEl.style.opacity = "";
        hiddenTargetEl = null;
      }
      if (!cancelled) {
        setImageFlip(null);
        setTransitionActive(false);
      }
    };

    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reducedMotion || !imageFlip.sourceRect || !backdrop || !cloneWrap) {
      navigateImmediate(imageFlip.targetPath, {
        skipScrollReset: typeof imageFlip.scrollYToRestore === "number",
      });
      if (typeof imageFlip.scrollYToRestore === "number") {
        window.scrollTo({ top: imageFlip.scrollYToRestore, left: 0, behavior: "instant" });
        getLenis()?.scrollTo(imageFlip.scrollYToRestore, { immediate: true });
      }
      window.dispatchEvent(
        new CustomEvent("image-transition-settled", {
          detail: { slug: imageFlip.slug, direction: imageFlip.direction },
        }),
      );
      finish();
      return;
    }

    const { left, top, width, height } = imageFlip.sourceRect;
    gsap.set(backdrop, { opacity: 0 });
    gsap.set(cloneWrap, {
      left,
      top,
      width,
      height,
      x: 0,
      y: 0,
      scaleX: 1,
      scaleY: 1,
      transformOrigin: "0 0",
      opacity: 1,
      force3D: true,
    });

    const ctx = gsap.context(() => {
      gsap.to(backdrop, {
        opacity: 1,
        duration: 0.18,
        ease: "power2.out",
        onComplete: () => {
          if (cancelled) return;

          navigateImmediate(imageFlip.targetPath, {
            skipScrollReset: typeof imageFlip.scrollYToRestore === "number",
          });

          const restoreAndMeasure = () => {
            if (cancelled) return;
            if (typeof imageFlip.scrollYToRestore === "number") {
              ScrollTrigger.refresh();
              window.scrollTo({ top: imageFlip.scrollYToRestore, left: 0, behavior: "instant" });
              getLenis()?.scrollTo(imageFlip.scrollYToRestore, { immediate: true });
            }

            requestAnimationFrame(() => {
              if (cancelled) return;
              const targetEl = document.querySelector<HTMLElement>(imageFlip.targetSelector);
              const toRect = targetEl?.getBoundingClientRect();
              const isInRange =
                Boolean(targetEl && toRect && toRect.width > 12 && toRect.height > 12) &&
                (toRect?.bottom ?? 0) > -180 &&
                (toRect?.top ?? 0) < window.innerHeight + 180;

              if (targetEl && toRect && isInRange) {
                hiddenTargetEl = targetEl;
                targetEl.style.opacity = "0";

                gsap.to(cloneWrap, {
                  x: toRect.left - left,
                  y: toRect.top - top,
                  scaleX: toRect.width / width,
                  scaleY: toRect.height / height,
                  duration: 0.48,
                  ease: "expo.inOut",
                  force3D: true,
                  onComplete: () => {
                    if (cancelled) return;
                    if (hiddenTargetEl) {
                      hiddenTargetEl.style.opacity = "1";
                      hiddenTargetEl = null;
                    }
                    window.dispatchEvent(
                      new CustomEvent("image-transition-settled", {
                        detail: { slug: imageFlip.slug, direction: imageFlip.direction },
                      }),
                    );
                    gsap.to(backdrop, {
                      opacity: 0,
                      duration: 0.28,
                      ease: "power3.out",
                    });
                    gsap.to(cloneWrap, {
                      opacity: 0,
                      duration: 0.12,
                      ease: "power2.out",
                      onComplete: finish,
                    });
                  },
                });
              } else {
                window.dispatchEvent(
                  new CustomEvent("image-transition-settled", {
                    detail: { slug: imageFlip.slug, direction: imageFlip.direction },
                  }),
                );
                gsap.to(cloneWrap, {
                  opacity: 0,
                  scale: 0.96,
                  duration: 0.28,
                  ease: "power2.out",
                });
                gsap.to(backdrop, {
                  opacity: 0,
                  duration: 0.32,
                  ease: "power2.out",
                  onComplete: finish,
                });
              }
            });
          };

          requestAnimationFrame(() => requestAnimationFrame(restoreAndMeasure));
        },
      });
    });

    return () => {
      cancelled = true;
      ctx.revert();
      if (hiddenTargetEl) {
        hiddenTargetEl.style.opacity = "";
        hiddenTargetEl = null;
      }
    };
  }, [imageFlip]);

  const inverted = getThemeInverted();
  const backdropColor = inverted ? "#FFFFFF" : "#000000";
  const CURTAIN_EASE = [0.77, 0, 0.175, 1] as const;

  return (
    <>
      {imageFlip && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-[9999] pointer-events-auto overflow-hidden select-none"
        >
          <div
            ref={backdropRef}
            style={{ backgroundColor: backdropColor }}
            className="absolute inset-0 opacity-0"
          />
          <div
            ref={cloneWrapRef}
            className="fixed overflow-hidden rounded-none will-change-transform"
          >
            <img
              src={imageFlip.imageSrc}
              alt={imageFlip.title || ""}
              className="w-full h-full object-cover object-center block select-none"
            />
          </div>
        </div>
      )}

      {(visible || phase !== "idle") && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-[9998] pointer-events-auto overflow-hidden select-none"
        >
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: phase === "enter" ? "0%" : phase === "exit" ? "-100%" : "100%" }}
            transition={{ duration: 0.42, ease: CURTAIN_EASE, delay: phase === "enter" ? 0 : 0.04 }}
            className={`absolute inset-0 ${inverted ? "bg-[#F5F5F5]" : "bg-[#121212]"}`}
          />
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: phase === "enter" ? "0%" : phase === "exit" ? "-100%" : "100%" }}
            transition={{ duration: 0.42, ease: CURTAIN_EASE, delay: phase === "enter" ? 0.04 : 0 }}
            className={`absolute inset-0 border-t flex flex-col justify-between p-8 sm:p-12 md:p-16 lg:p-20 shadow-2xl ${
              inverted
                ? "bg-[#FFFFFF] text-[#000000] border-black/10"
                : "bg-[#000000] text-[#FFFFFF] border-white/10"
            }`}
          >
            <div className="w-full flex items-center justify-between text-xs uppercase tracking-[0.16em] opacity-45 font-['Inter_Tight',sans-serif]">
              <span>SOLOMON // PORTFOLIO</span>
              <span className="hidden sm:inline-block">2026 INDEX</span>
            </div>

            <div className="my-auto flex flex-col items-center justify-center text-center max-w-4xl mx-auto px-4">
              <AnimatePresence mode="wait">
                <motion.div
                  key={meta.title}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -16 }}
                  transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                  className="flex flex-col items-center gap-3"
                >
                  {meta.subtitle && (
                    <span className="text-xs uppercase tracking-[0.22em] opacity-50 block">
                      {meta.subtitle}
                    </span>
                  )}
                  <h2 className="text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-normal tracking-[-0.04em] uppercase font-['Inter_Tight',sans-serif] leading-none">
                    {meta.title}
                  </h2>
                  {meta.category && (
                    <span className="text-xs sm:text-[13px] opacity-50 font-normal tracking-wide mt-1">
                      {meta.category}
                    </span>
                  )}
                </motion.div>
              </AnimatePresence>

              <div className={`w-28 sm:w-36 h-[1px] overflow-hidden mt-8 relative ${inverted ? "bg-black/15" : "bg-white/15"}`}>
                <motion.div
                  initial={{ x: "-100%" }}
                  animate={{ x: phase === "enter" ? "0%" : "100%" }}
                  transition={{ duration: 0.4, ease: "easeInOut" }}
                  className={`absolute inset-0 ${inverted ? "bg-black" : "bg-white"}`}
                />
              </div>
            </div>

            <div className="w-full flex items-center justify-between text-[11px] opacity-40 uppercase tracking-[0.16em]">
              <span>VISUAL & DIGITAL SYSTEMS</span>
              <span>LOADING VIEW</span>
            </div>
          </motion.div>
        </div>
      )}
    </>
  );
}
