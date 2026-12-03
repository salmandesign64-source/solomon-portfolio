import gsap from "gsap";
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { PRELOADER_FALLBACK_IMAGES } from "@/lib/assets";
import { pauseSmoothScroll, resumeSmoothScroll } from "@/lib/smoothScroll";

interface CurtainPreloaderProps {
  wordmark?: string;
  label?: string;
  images?: string[];
  heroImageUrl?: string;
  backgroundColor?: string;
  textColor?: string;
  onComplete?: () => void;
}

const COLUMNS = [0, 1, 2, 3];

export function CurtainPreloader({
  wordmark = "Strategic Design",
  label = "Selected work — 2026",
  images,
  heroImageUrl = "",
  backgroundColor = "#ffffff",
  textColor = "#121212",
  onComplete,
}: CurtainPreloaderProps) {
  const [runId, setRunId] = useState(1);
  const [readyToAnimate, setReadyToAnimate] = useState(false);
  const [isRevealing, setIsRevealing] = useState(false);
  const [reducedOut, setReducedOut] = useState(false);
  const [finished, setFinished] = useState(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const panelRefs = useRef<Array<HTMLDivElement | null>>([]);
  const leftLabelRef = useRef<HTMLSpanElement | null>(null);
  const rightLabelRef = useRef<HTMLSpanElement | null>(null);
  const captionRef = useRef<HTMLParagraphElement | null>(null);
  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);

  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const imagesPropRef = useRef(images);
  imagesPropRef.current = images;
  const heroImgPropRef = useRef(heroImageUrl);
  heroImgPropRef.current = heroImageUrl;

  const stackImages = useMemo(() => {
    const list: string[] = [];
    const seen = new Set<string>();
    const pushUnique = (val?: string) => {
      const trimmed = (val || "").trim();
      if (trimmed && !seen.has(trimmed)) {
        seen.add(trimmed);
        list.push(trimmed);
      }
    };
    PRELOADER_FALLBACK_IMAGES.forEach(pushUnique);
    if (Array.isArray(imagesPropRef.current)) imagesPropRef.current.forEach(pushUnique);
    while (list.length < 8 && list.length > 0) {
      list.push(list[list.length % PRELOADER_FALLBACK_IMAGES.length]);
    }
    return list.slice(0, 8);
  }, [runId]);

  useEffect(() => {
    if (finished) {
      resumeSmoothScroll("preloader");
    } else {
      pauseSmoothScroll("preloader");
    }
    return () => resumeSmoothScroll("preloader");
  }, [finished]);

  useEffect(() => {
    let active = true;
    const timeoutId = setTimeout(() => {
      if (active) setReadyToAnimate(true);
    }, 1200);

    if (typeof document !== "undefined" && document.fonts) {
      document.fonts.ready.then(() => {
        if (active) {
          clearTimeout(timeoutId);
          setReadyToAnimate(true);
        }
      });
    }
    return () => {
      active = false;
      clearTimeout(timeoutId);
    };
  }, [runId]);

  useEffect(() => {
    if (!readyToAnimate) return;

    let cancelled = false;
    let loopTimer: number | null = null;
    let revealTl: gsap.core.Timeline | null = null;

    window.dispatchEvent(new CustomEvent("curtain-intro-hide-header"));

    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cards = cardRefs.current.filter((el): el is HTMLDivElement => Boolean(el));
    const panels = panelRefs.current.filter((el): el is HTMLDivElement => Boolean(el));
    const totalCards = cards.length;
    const lastIdx = totalCards - 1;

    panels.forEach((p) => gsap.set(p, { yPercent: 0, force3D: true }));
    cards.forEach((c, idx) =>
      gsap.set(c, {
        y: 0,
        scale: 1,
        opacity: idx === 0 ? 1 : 0,
        zIndex: idx === 0 ? 10 : 1,
        force3D: true,
      }),
    );

    if (leftLabelRef.current) {
      gsap.fromTo(
        leftLabelRef.current,
        { opacity: 0, x: -10 },
        { opacity: 1, x: 0, duration: 0.45, ease: "power3.out", delay: 0.05 },
      );
    }
    if (rightLabelRef.current) {
      gsap.fromTo(
        rightLabelRef.current,
        { opacity: 0, x: 10 },
        { opacity: 1, x: 0, duration: 0.45, ease: "power3.out", delay: 0.14 },
      );
    }
    if (captionRef.current) {
      gsap.fromTo(
        captionRef.current,
        { opacity: 0, y: 8 },
        { opacity: 0.72, y: 0, duration: 0.48, ease: "power3.out", delay: 0.16 },
      );
    }

    let imagesPreloaded = false;
    const minHoldMs = 1550;
    const startTime = performance.now();

    Promise.all(
      [...stackImages, heroImgPropRef.current].filter(Boolean).map(
        (src) =>
          new Promise<void>((resolve) => {
            const img = new Image();
            img.referrerPolicy = "no-referrer";
            img.onload = () => resolve();
            img.onerror = () => resolve();
            img.src = src;
          }),
      ),
    ).then(() => {
      imagesPreloaded = true;
    });

    const safetyTimeout = window.setTimeout(() => {
      imagesPreloaded = true;
    }, 5500);

    let activeCard = 0;
    let cycles = 0;
    const minCycles = totalCards;

    const playReveal = () => {
      if (cancelled) return;
      if (reducedMotion) {
        setReducedOut(true);
        window.dispatchEvent(new CustomEvent("curtain-intro-revealing"));
        window.setTimeout(() => {
          if (!cancelled) {
            setFinished(true);
            window.dispatchEvent(new CustomEvent("curtain-intro-show-header"));
            onCompleteRef.current?.();
          }
        }, 380);
        return;
      }

      const firstCard = cards[0];
      const measuredH = firstCard ? firstCard.getBoundingClientRect().height : 120;
      const cardH = measuredH > 20 ? measuredH : 120;
      const gap = window.innerWidth < 640 ? 6 : 8;
      const pitch = cardH + gap;
      const vh = window.innerHeight || 800;

      const verticalCount = Math.min(5, totalCards);
      const verticalStart = totalCards - verticalCount;
      const verticalCards = cards.slice(verticalStart);
      const verticalMid = Math.floor(verticalCount / 2);

      cards.slice(0, verticalStart).forEach((c) => {
        gsap.set(c, { opacity: 0, autoAlpha: 0, display: "none" });
      });

      verticalCards.forEach((c, vIdx) => {
        const isCenter = vIdx === verticalMid;
        gsap.set(c, {
          y: 0,
          scale: isCenter ? 1 : 0.94,
          opacity: isCenter ? 1 : 0,
          zIndex: verticalCount - Math.abs(vIdx - verticalMid),
          force3D: true,
        });
      });

      revealTl = gsap.timeline({
        onComplete: () => {
          if (!cancelled) {
            setFinished(true);
            onCompleteRef.current?.();
          }
        },
      });

      verticalCards.forEach((c, vIdx) => {
        const yTarget = (vIdx - (verticalCount - 1) / 2) * pitch;
        const distFromCenter = Math.abs(vIdx - verticalMid);
        revealTl!.to(
          c,
          { y: yTarget, scale: 1, opacity: 1, duration: 0.62, ease: "expo.out", force3D: true },
          distFromCenter * 0.05,
        );
      });

      const fadeLabelsAt = 0.76;
      const labelNodes = [leftLabelRef.current, rightLabelRef.current, captionRef.current].filter(
        Boolean,
      );
      if (labelNodes.length > 0) {
        revealTl.to(
          labelNodes,
          { opacity: 0, y: -12, duration: 0.24, ease: "power2.in" },
          fadeLabelsAt,
        );
      }

      const liftAt = fadeLabelsAt + 0.06;
      const liftDist = Math.round(vh * 0.65 + 2.5 * pitch);
      verticalCards.forEach((c, vIdx) => {
        const baseOffset = (vIdx - (verticalCount - 1) / 2) * pitch;
        const delayIdx = verticalCount - 1 - vIdx;
        revealTl!.to(
          c,
          { y: baseOffset - liftDist, duration: 0.46, ease: "power3.in", force3D: true },
          liftAt + delayIdx * 0.028,
        );
      });

      const curtainAt = liftAt + 0.42;
      panels.forEach((panel, idx) => {
        revealTl!.to(
          panel,
          { yPercent: -104, duration: 0.72, ease: "power3.inOut", force3D: true },
          curtainAt + idx * 0.085,
        );
      });

      revealTl.call(
        () => {
          if (!cancelled) {
            setIsRevealing(true);
            window.dispatchEvent(new CustomEvent("curtain-intro-revealing"));
          }
        },
        [],
        curtainAt + 0.52,
      );

      revealTl.call(
        () => {
          if (!cancelled) {
            window.dispatchEvent(new CustomEvent("curtain-intro-show-header"));
          }
        },
        [],
        curtainAt + 0.74,
      );
    };

    const tickShuffle = () => {
      if (cancelled) return;
      const elapsed = performance.now() - startTime;
      cycles += 1;
      if (elapsed >= minHoldMs && imagesPreloaded && cycles >= minCycles) {
        const settleIdx = totalCards >= 5 ? totalCards - 5 + 2 : lastIdx;
        cards.forEach((c, idx) => {
          gsap.set(c, { opacity: idx === settleIdx ? 1 : 0, zIndex: idx === settleIdx ? 10 : 1 });
        });
        loopTimer = window.setTimeout(playReveal, 110);
        return;
      }

      activeCard = (activeCard + 1) % totalCards;
      cards.forEach((c, idx) => {
        gsap.set(c, { opacity: idx === activeCard ? 1 : 0, zIndex: idx === activeCard ? 10 : 1 });
      });
      loopTimer = window.setTimeout(tickShuffle, 175);
    };

    loopTimer = window.setTimeout(tickShuffle, 175);

    return () => {
      cancelled = true;
      if (loopTimer !== null) window.clearTimeout(loopTimer);
      window.clearTimeout(safetyTimeout);
      revealTl?.kill();
    };
  }, [readyToAnimate, runId, stackImages]);

  const replay = useCallback(() => {
    setIsRevealing(false);
    setReducedOut(false);
    setFinished(false);
    setRunId((id) => id + 1);
  }, []);

  useEffect(() => {
    (window as unknown as { replayCurtainIntro?: () => void }).replayCurtainIntro = replay;
    return () => {
      delete (window as unknown as { replayCurtainIntro?: () => void }).replayCurtainIntro;
    };
  }, [replay]);

  if (finished) return null;

  return (
    <div
      key={`curtain-intro-run-${runId}`}
      ref={stageRef}
      className={`cappen-loader ${isRevealing ? "is-revealing" : ""} ${
        reducedOut ? "is-reduced-out" : ""
      }`}
      role="progressbar"
      aria-label="Loading portfolio"
      style={
        {
          opacity: readyToAnimate ? 1 : 0,
          transition: "opacity 0.2s ease",
          "--preloader-bg": backgroundColor || "#ffffff",
          "--preloader-fg": textColor || "#121212",
        } as CSSProperties
      }
    >
      <div className="cappen-split-panels" aria-hidden="true">
        {COLUMNS.map((colIdx) => (
          <div key={colIdx} className="cappen-split-col-slot">
            <div
              ref={(el) => {
                panelRefs.current[colIdx] = el;
              }}
              className="cappen-split-col"
            />
          </div>
        ))}
      </div>

      <div className="cappen-stack-anchor">
        <div className="cappen-stack-slot">
          {stackImages.map((src, idx) => (
            <div
              key={`${src}-${idx}`}
              ref={(el) => {
                cardRefs.current[idx] = el;
              }}
              className="cappen-stack-card"
            >
              <img
                src={src}
                alt={`Portfolio preview ${idx + 1}`}
                loading="eager"
                decoding="async"
                referrerPolicy="no-referrer"
                onError={(e) => {
                  const img = e.currentTarget;
                  const fallback = PRELOADER_FALLBACK_IMAGES[idx % PRELOADER_FALLBACK_IMAGES.length];
                  if (fallback && img.src !== fallback && !img.dataset.fallbackApplied) {
                    img.dataset.fallbackApplied = "true";
                    img.src = fallback;
                  }
                }}
              />
            </div>
          ))}
        </div>
      </div>

      <span ref={leftLabelRef} className="cappen-side-label cappen-side-label--left">
        {wordmark || "Strategic Design"}
      </span>
      <span ref={rightLabelRef} className="cappen-side-label cappen-side-label--right">
        Digital Craft
      </span>
      <p ref={captionRef} className="cappen-bottom-caption">
        {label}
      </p>
    </div>
  );
}
