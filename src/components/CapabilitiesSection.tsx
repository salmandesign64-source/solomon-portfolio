import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight } from "lucide-react";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  KINETIC_CHAR_INITIAL,
  KINETIC_CHAR_TO,
  KineticChars,
  KineticText,
  ResponsiveImage,
  SpringReveal,
} from "@/components/MotionPrimitives";
import { DEFAULT_CAPABILITIES } from "@/data/defaults";
import capFlowdayImg from "@/assets/cap-flowday.png";
import capFrameImg from "@/assets/cap-frame.jpg";
import capKombuchaImg from "@/assets/cap-kombucha.jpg";
import capVelaImg from "@/assets/cap-vela.jpg";
import { ASSETS, getFallbackImage, resolveImageUrl } from "@/lib/assets";
import { scrollToTarget } from "@/lib/smoothScroll";
import { SITE_MOTION, useThemeInverted } from "@/lib/theme";
import type { CapabilitiesContent } from "@/types/portfolio";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const CAP_EASE = SITE_MOTION.gsapEntranceEase;
const CAPABILITY_CARD_IMAGES = [
  capKombuchaImg,
  capFlowdayImg,
  capVelaImg,
  capFrameImg,
];

function formatTitleCase(title: string): string {
  const trimmed = (title || "").trim();
  if (!trimmed) return "";
  if (/[a-z]/.test(trimmed)) return trimmed;
  return trimmed.toLowerCase().replace(/\b[a-z]+\b/g, (word) =>
    word === "ui" || word === "ux" || word === "ai" || word === "3d"
      ? word.toUpperCase()
      : word.charAt(0).toUpperCase() + word.slice(1),
  );
}

function getCardMetadata(title: string, category: string, description?: string) {
  const lower = title.toLowerCase();
  let primaryTag = "Strategy";
  let fallbackDesc = "Crafted with strategic clarity and timeless precision.";

  if (lower.includes("visual") || lower.includes("art")) {
    primaryTag = "Art Direction";
    fallbackDesc = "Sharp visual narratives built for lasting clarity.";
  } else if (lower.includes("ui") || lower.includes("ux") || lower.includes("product")) {
    primaryTag = "Design Systems";
    fallbackDesc = "Scalable interfaces engineered for everyday flow.";
  } else if (lower.includes("brand") || lower.includes("identity")) {
    primaryTag = "Logomarks";
    fallbackDesc = "Distinctive identities anchored in typographic craft.";
  } else if (lower.includes("digital") || lower.includes("web") || lower.includes("motion")) {
    primaryTag = "Interactive Web";
    fallbackDesc = "Expressive digital spaces driven by deliberate motion.";
  } else if (category) {
    const first = category
      .split(/&|,|·|\//)
      .map((s) => s.trim())
      .filter(Boolean)[0];
    if (first) primaryTag = first;
  }

  return {
    primaryTag,
    descriptor: (description || "").trim() || fallbackDesc,
  };
}

export function CapabilitiesSection({ content }: { content?: CapabilitiesContent }) {
  const inverted = useThemeInverted();
  const stageBg = inverted ? "#000000" : "#ffffff";
  const stageText = inverted ? "text-[#FFFFFF]" : "text-[#000000]";
  const data = content || DEFAULT_CAPABILITIES;
  const items = data.items?.length ? data.items : DEFAULT_CAPABILITIES.items;
  const sectionTag = data.sectionTag || "What I Do";
  const sectionSubtitle =
    data.sectionSubtitle ||
    "Specialized disciplines across strategic visual design, scalable product interfaces, and bespoke brand architecture.";
  const coverImageRaw = (data.backgroundImageUrl || "").trim() || ASSETS.ferma;
  const coverImage = resolveImageUrl(coverImageRaw, 1800, 86, "Services Studio");

  const sectionRef = useRef<HTMLElement | null>(null);
  const desktopStageRef = useRef<HTMLDivElement | null>(null);
  const parallaxWrapRef = useRef<HTMLDivElement | null>(null);
  const coverScaleRef = useRef<HTMLDivElement | null>(null);
  const coverOverlayRef = useRef<HTMLDivElement | null>(null);
  const coverDimmerRef = useRef<HTMLDivElement | null>(null);
  const cardsTrackRef = useRef<HTMLDivElement | null>(null);
  const navThemeRef = useRef<"light" | "dark">("light");
  const invertedRef = useRef<boolean>(inverted);
  invertedRef.current = inverted;

  const [resizeTick, setResizeTick] = useState(0);

  const updateNavTheme = useCallback((theme: "light" | "dark") => {
    if (navThemeRef.current !== theme) {
      navThemeRef.current = theme;
      if (sectionRef.current) {
        sectionRef.current.setAttribute("data-nav-theme", theme);
        window.dispatchEvent(new CustomEvent("capabilities-nav-theme-change"));
      }
    }
  }, []);

  useEffect(() => {
    const stageEl = desktopStageRef.current;
    if (!stageEl || typeof ResizeObserver === "undefined") return;
    let prevW = stageEl.clientWidth;
    let prevH = stageEl.clientHeight;
    let timer: ReturnType<typeof setTimeout>;
    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = Math.round(entry.contentRect.width);
      const h = Math.round(entry.contentRect.height);
      if (w === 0 || h === 0) return;
      if (Math.abs(w - prevW) > 4 || Math.abs(h - prevH) > 4) {
        prevW = w;
        prevH = h;
        clearTimeout(timer);
        timer = setTimeout(() => setResizeTick((t) => t + 1), 160);
      }
    });
    observer.observe(stageEl);
    return () => {
      clearTimeout(timer);
      observer.disconnect();
    };
  }, []);

  useLayoutEffect(() => {
    const sectionEl = sectionRef.current;
    if (!sectionEl || items.length === 0) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      updateNavTheme("dark");
      const stage = desktopStageRef.current;
      const parallax = parallaxWrapRef.current;
      const scaleBox = coverScaleRef.current;
      const track = cardsTrackRef.current;
      const overlay = coverOverlayRef.current;
      sectionEl.style.backgroundColor = stageBg;
      if (stage) stage.style.backgroundColor = stageBg;
      if (parallax) gsap.set(parallax, { y: 0 });
      if (scaleBox) gsap.set(scaleBox, { scale: 1 });
      if (track) gsap.set(track, { x: 0, autoAlpha: 1 });
      if (overlay) gsap.set(overlay, { opacity: 1 });
      gsap.set(sectionEl.querySelectorAll(".cap-cover-reveal"), { opacity: 1, y: 0 });

      Array.from(sectionEl.querySelectorAll<HTMLElement>(".cap-hcard")).forEach((card) => {
        const media = card.querySelector<HTMLElement>(".cap-hcard-media");
        const footer = card.querySelector<HTMLElement>(".cap-hcard-footer");
        const meta = card.querySelectorAll(".cap-card-meta-reveal");
        const chars = card.querySelectorAll(".cap-title-char");
        if (footer && stage) {
          const sh = stage.clientHeight || window.innerHeight;
          const mh =
            media?.offsetHeight || Math.min(Math.round(sh * 0.8), Math.round(stage.clientWidth * 0.45));
          const fh = footer.offsetHeight || Math.round(sh * 0.75);
          const visibleFooter = Math.max(128, sh - mh);
          gsap.set(footer, { y: Math.max(0, fh - visibleFooter) });
        }
        gsap.set(meta, { opacity: 1, y: 0 });
        gsap.set(chars, {
          opacity: 1,
          scaleY: 1,
          scaleX: 1,
          skewX: 0,
          rotate: 0,
          yPercent: 0,
        });
      });
      return;
    }

    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add(
        {
          isDesktop: "(min-width: 1024px)",
          isTablet: "(min-width: 768px) and (max-width: 1023px)",
        },
        () => {
          const stage = desktopStageRef.current;
          const parallax = parallaxWrapRef.current;
          const scaleBox = coverScaleRef.current;
          const overlay = coverOverlayRef.current;
          const dimmer = coverDimmerRef.current;
          const track = cardsTrackRef.current;
          if (!stage || !parallax || !scaleBox || !overlay || !track) return;

          const stageW = stage.clientWidth || window.innerWidth;
          const stageH = stage.clientHeight || window.innerHeight;
          const minScale = 0.1;
          const midScale = 0.46;
          const parallaxOffset = -Math.round(stageH * 0.43);
          const scaleMix = { a: 0, b: 0 };

          const applyScale = () => {
            const s = minScale + (midScale - minScale) * scaleMix.a + (1 - midScale) * scaleMix.b;
            gsap.set(scaleBox, { scale: s, force3D: true });
          };

          const cards = Array.from(track.querySelectorAll<HTMLElement>(".cap-hcard"));
          const firstMedia = cards[0]?.querySelector<HTMLElement>(".cap-hcard-media");
          const firstFooter = cards[0]?.querySelector<HTMLElement>(".cap-hcard-footer");
          const mediaH =
            firstMedia?.offsetHeight || Math.min(Math.round(stageH * 0.8), Math.round(stageW * 0.45));
          const footerH = firstFooter?.offsetHeight || Math.round(stageH * 0.75);
          const minVisibleFooter = Math.max(128, stageH - mediaH);
          const initialFooterPeek = Math.min(
            footerH,
            Math.max(Math.round(stageH * 0.5), minVisibleFooter + Math.round(mediaH * 0.28)),
          );
          const footerStartY = Math.max(0, footerH - initialFooterPeek);
          const footerEndY = Math.max(0, footerH - minVisibleFooter);

          const setLightTheme = (theme: "light" | "dark") => {
            const bg = invertedRef.current ? "#000000" : "#ffffff";
            sectionEl.style.backgroundColor = bg;
            stage.style.backgroundColor = bg;
            updateNavTheme(invertedRef.current ? "dark" : theme);
          };

          setLightTheme("light");
          gsap.set(parallax, { y: parallaxOffset, force3D: true });
          gsap.set(scaleBox, { scale: minScale, transformOrigin: "50% 50%", force3D: true });
          gsap.set(overlay, { opacity: 0 });
          if (dimmer) gsap.set(dimmer, { opacity: 0 });
          gsap.set(track, { x: stageW + 40, autoAlpha: 0, force3D: true });

          const coverReveals = Array.from(overlay.querySelectorAll(".cap-cover-reveal"));
          gsap.set(coverReveals, { opacity: 0, y: 20, force3D: true });
          const coverChars = Array.from(overlay.querySelectorAll(".cap-cover-char"));
          if (coverChars.length > 0) gsap.set(coverChars, KINETIC_CHAR_INITIAL);

          cards.forEach((card) => {
            const imgInner = card.querySelector(".cap-hcard-img-inner");
            const footer = card.querySelector(".cap-hcard-footer");
            const meta = card.querySelectorAll(".cap-card-meta-reveal");
            const titleChars = card.querySelectorAll(".cap-title-char");
            if (imgInner) gsap.set(imgInner, { scale: 1.08, transformOrigin: "50% 50%", force3D: true });
            if (footer) gsap.set(footer, { y: footerStartY, force3D: true });
            if (meta.length > 0) gsap.set(meta, { opacity: 0, y: 14, force3D: true });
            if (titleChars.length > 0) gsap.set(titleChars, KINETIC_CHAR_INITIAL);
          });

          // Entrance Scrub
          const enterTl = gsap.timeline();
          enterTl.fromTo(parallax, { y: parallaxOffset }, { y: 0, duration: 1, ease: "none", force3D: true }, 0);
          enterTl.fromTo(scaleMix, { a: 0 }, { a: 1, duration: 1, ease: "power2.in", onUpdate: applyScale }, 0);
          ScrollTrigger.create({
            trigger: stage,
            start: "top bottom",
            end: "top top",
            scrub: true,
            refreshPriority: 2,
            animation: enterTl,
            invalidateOnRefresh: true,
            onEnter: () => setLightTheme("light"),
            onLeave: () => {
              scaleMix.a = 1;
              applyScale();
            },
            onLeaveBack: () => {
              scaleMix.a = 0;
              applyScale();
              setLightTheme("light");
            },
          });

          // Main Pinned Timeline
          const mainTl = gsap.timeline();
          const expandDur = 0.95;
          const overlayDelay = 0.42;
          const overlayDur = 0.55;
          const trackStart = 1.05;
          const trackDur = Math.max(2.6, items.length * 0.85);

          mainTl.fromTo(
            scaleMix,
            { b: 0 },
            { b: 1, duration: expandDur, ease: "power2.out", immediateRender: false, onUpdate: applyScale },
            0,
          );

          mainTl.fromTo(
            overlay,
            { opacity: 0 },
            { opacity: 1, duration: overlayDur * 0.75, ease: "power2.out", immediateRender: false },
            overlayDelay,
          );

          if (coverReveals.length > 0) {
            mainTl.fromTo(
              coverReveals,
              { opacity: 0, y: 20 },
              {
                opacity: 1,
                y: 0,
                duration: overlayDur * 0.95,
                stagger: 0.08,
                ease: SITE_MOTION.gsapEntranceEase,
                immediateRender: false,
                force3D: true,
              },
              overlayDelay + 0.1,
            );
          }

          if (coverChars.length > 0) {
            const charStagger = Math.min(0.014, 0.34 / Math.max(1, coverChars.length));
            mainTl.fromTo(
              coverChars,
              { opacity: 0 },
              {
                opacity: 1,
                duration: 0.34,
                stagger: charStagger,
                ease: "power2.out",
                immediateRender: false,
              },
              overlayDelay + 0.12,
            );
            mainTl.fromTo(
              coverChars,
              {
                scaleY: KINETIC_CHAR_INITIAL.scaleY,
                scaleX: KINETIC_CHAR_INITIAL.scaleX,
                skewX: KINETIC_CHAR_INITIAL.skewX,
                rotate: KINETIC_CHAR_INITIAL.rotate,
                yPercent: KINETIC_CHAR_INITIAL.yPercent,
              },
              {
                ...KINETIC_CHAR_TO,
                duration: 0.78,
                stagger: charStagger,
                ease: SITE_MOTION.gsapCharEase,
                immediateRender: false,
              },
              overlayDelay + 0.12,
            );
          }

          if (dimmer) {
            mainTl.fromTo(
              dimmer,
              { opacity: 0 },
              { opacity: 0.42, duration: trackDur * 0.35, ease: "power2.out", immediateRender: false },
              trackStart,
            );
          }

          const trackTotalW = track.scrollWidth;
          const startX = stageW + 40;
          const endX = Math.min(0, -(trackTotalW - stageW));
          const travelDist = Math.max(1, startX - endX);

          mainTl.fromTo(
            track,
            { autoAlpha: 0 },
            { autoAlpha: 1, duration: 0.08, ease: "none", immediateRender: false },
            trackStart,
          );
          mainTl.fromTo(
            track,
            { x: startX },
            { x: endX, duration: trackDur, ease: "none", immediateRender: false, force3D: true },
            trackStart,
          );

          cards.forEach((card, idx) => {
            const cardLeft = card.offsetLeft;
            const cardW = card.offsetWidth || stageW * 0.6;
            const isLast = idx === items.length - 1;
            const enterDist = Math.max(0, startX - stageW + cardLeft);
            const enterLead = enterDist + stageW * 0.05;
            const exitDist = isLast
              ? travelDist * 0.94
              : Math.min(travelDist * 0.93, enterDist + Math.max(cardW * 0.72, stageW * 0.65));
            const startRatio = Math.min(0.84, enterLead / travelDist);
            const endRatio = Math.max(startRatio + 0.14, Math.min(0.97, exitDist / travelDist));
            const cardStartAt = trackStart + trackDur * startRatio;
            const cardSpan = Math.max(0.45, trackDur * (endRatio - startRatio));

            const footer = card.querySelector(".cap-hcard-footer");
            const imgInner = card.querySelector(".cap-hcard-img-inner");
            const meta = Array.from(card.querySelectorAll(".cap-card-meta-reveal"));
            const titleChars = Array.from(card.querySelectorAll(".cap-title-char"));

            if (footer) {
              mainTl.fromTo(
                footer,
                { y: footerStartY },
                { y: footerEndY, duration: cardSpan, ease: CAP_EASE, immediateRender: false, force3D: true },
                cardStartAt,
              );
            }
            if (imgInner) {
              mainTl.fromTo(
                imgInner,
                { scale: 1.08 },
                { scale: 1, duration: cardSpan, ease: CAP_EASE, immediateRender: false, force3D: true },
                cardStartAt,
              );
            }
            if (titleChars.length > 0) {
              const titleStagger = Math.min(0.016, (cardSpan * 0.32) / Math.max(1, titleChars.length));
              const titleStart = cardStartAt + cardSpan * 0.1;
              mainTl.fromTo(
                titleChars,
                { opacity: 0 },
                {
                  opacity: 1,
                  duration: cardSpan * 0.42,
                  stagger: titleStagger,
                  ease: "power2.out",
                  immediateRender: false,
                },
                titleStart,
              );
              mainTl.fromTo(
                titleChars,
                {
                  scaleY: KINETIC_CHAR_INITIAL.scaleY,
                  scaleX: KINETIC_CHAR_INITIAL.scaleX,
                  skewX: KINETIC_CHAR_INITIAL.skewX,
                  rotate: KINETIC_CHAR_INITIAL.rotate,
                  yPercent: KINETIC_CHAR_INITIAL.yPercent,
                },
                {
                  ...KINETIC_CHAR_TO,
                  duration: cardSpan * 0.84,
                  stagger: titleStagger,
                  ease: SITE_MOTION.gsapCharEase,
                  immediateRender: false,
                },
                titleStart,
              );
            }
            if (meta.length > 0) {
              mainTl.fromTo(
                meta,
                { opacity: 0, y: 14 },
                {
                  opacity: 1,
                  y: 0,
                  duration: cardSpan * 0.7,
                  stagger: 0.05,
                  ease: SITE_MOTION.gsapEntranceEase,
                  immediateRender: false,
                  force3D: true,
                },
                cardStartAt + cardSpan * 0.16,
              );
            }
          });

          mainTl.to({}, { duration: 0.12 });

          const pinDistance = () =>
            Math.max(
              window.innerHeight * 3.4,
              Math.round((items.length * 0.85 + 1.2) * window.innerHeight),
            );
          const totalDuration = mainTl.duration() || 1;
          const darkThreshold = Math.min(0.95, Math.max(0.05, overlayDelay / totalDuration));

          ScrollTrigger.create({
            trigger: stage,
            pin: true,
            pinSpacing: true,
            scrub: true,
            refreshPriority: 1,
            start: "top top",
            end: () => `+=${pinDistance()}`,
            animation: mainTl,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onEnter: () => setLightTheme("light"),
            onEnterBack: () => setLightTheme("dark"),
            onLeave: () => {
              scaleMix.b = 1;
              applyScale();
              setLightTheme("light");
            },
            onLeaveBack: () => {
              scaleMix.b = 0;
              applyScale();
              setLightTheme("light");
            },
            onUpdate: (self) => {
              if (self.isActive) {
                setLightTheme(self.progress >= darkThreshold ? "dark" : "light");
              }
            },
          });
        },
      );

      mm.add("(max-width: 767px)", () => {
        updateNavTheme("light");

        const mobileRoot = sectionEl.querySelector<HTMLElement>(".cap-mobile-root");
        const mobileCover = sectionEl.querySelector<HTMLElement>(".cap-mobile-cover");
        const mobileCoverScale = sectionEl.querySelector<HTMLElement>(".cap-mobile-cover-scale");
        const mobileOverlay = sectionEl.querySelector<HTMLElement>(".cap-mobile-cover-overlay");
        const mobileCards = Array.from(sectionEl.querySelectorAll<HTMLElement>(".cap-mobile-card"));

        if (mobileCover && mobileCoverScale) {
          gsap.fromTo(
            mobileCoverScale,
            { scale: 0.84, y: 40 },
            {
              scale: 1,
              y: 0,
              ease: "none",
              force3D: true,
              scrollTrigger: {
                trigger: mobileCover,
                start: "top bottom",
                end: "top top",
                scrub: true,
                refreshPriority: 1,
                invalidateOnRefresh: true,
                onLeave: () => updateNavTheme("dark"),
                onEnterBack: () => updateNavTheme("dark"),
                onLeaveBack: () => updateNavTheme("light"),
              },
            },
          );
        }

        if (mobileCover && mobileOverlay) {
          gsap.fromTo(
            mobileOverlay,
            { opacity: 0.35, y: 20 },
            {
              opacity: 1,
              y: 0,
              ease: "power2.out",
              scrollTrigger: {
                trigger: mobileCover,
                start: "top 68%",
                end: "top 15%",
                scrub: true,
                invalidateOnRefresh: true,
              },
            },
          );
        }

        mobileCards.forEach((card, idx) => {
          const nextCard = mobileCards[idx + 1];
          const veil = card.querySelector<HTMLElement>(".cap-mobile-veil");
          const imgInner = card.querySelector<HTMLElement>(".cap-hcard-img-inner");

          if (imgInner) {
            gsap.fromTo(
              imgInner,
              { scale: 1.07 },
              {
                scale: 1,
                ease: "none",
                force3D: true,
                scrollTrigger: {
                  trigger: card,
                  start: "top bottom",
                  end: "top top",
                  scrub: true,
                  invalidateOnRefresh: true,
                },
              },
            );
          }

          if (nextCard && veil) {
            gsap.fromTo(
              veil,
              { opacity: 0 },
              {
                opacity: 0.16,
                ease: "none",
                scrollTrigger: {
                  trigger: nextCard,
                  start: "top bottom",
                  end: "top top",
                  scrub: true,
                  invalidateOnRefresh: true,
                },
              },
            );
          }
        });

        if (mobileRoot) {
          ScrollTrigger.create({
            trigger: mobileRoot,
            start: "top 20%",
            end: "bottom 20%",
            onEnter: () => updateNavTheme("dark"),
            onLeave: () => updateNavTheme("light"),
            onEnterBack: () => updateNavTheme("dark"),
            onLeaveBack: () => updateNavTheme("light"),
          });
        }
      });
    }, sectionRef);

    let unmounted = false;
    document.fonts?.ready?.then(() => {
      if (!unmounted) ScrollTrigger.refresh();
    });

    let resizeTimer: ReturnType<typeof setTimeout>;
    const onResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => ScrollTrigger.refresh(), 160);
    };
    window.addEventListener("resize", onResize, { passive: true });

    return () => {
      unmounted = true;
      clearTimeout(resizeTimer);
      window.removeEventListener("resize", onResize);
      mm.revert();
      ctx.revert();
    };
  }, [items.length, resizeTick, updateNavTheme]);

  return (
    <section
      id="capabilities"
      ref={sectionRef}
      data-nav-theme={inverted ? "dark" : "light"}
      aria-label={sectionTag}
      style={{ backgroundColor: stageBg }}
      className={`relative z-10 w-full ${stageText} font-['Inter_Tight',sans-serif] select-none transition-colors duration-300`}
    >
      {/* Desktop / Tablet Pinned Horizontal Track */}
      <div
        ref={desktopStageRef}
        style={{ backgroundColor: stageBg }}
        className="hidden md:block relative w-full h-screen min-h-[640px] overflow-hidden transition-colors duration-300"
      >
        <div
          ref={parallaxWrapRef}
          className="absolute inset-0 z-10 overflow-visible pointer-events-none will-change-transform"
        >
          <div
            ref={coverScaleRef}
            style={{ transform: "scale(0.1)", transformOrigin: "50% 50%" }}
            className="relative w-full h-full overflow-hidden bg-[#000000] pointer-events-auto will-change-transform"
          >
            <div className="absolute inset-0 z-0 overflow-hidden bg-[#000000]">
              <video
                src="/Salman-Khan-Showreel-1080p-silent.mp4"
                poster={coverImage}
                autoPlay
                loop
                muted
                playsInline
                preload="auto"
                aria-label={sectionTag}
                className="cap-cover-bg-inner w-full h-full object-cover object-center pointer-events-none"
              />
            </div>

            <div
              ref={coverOverlayRef}
              style={{ opacity: 0 }}
              className="relative z-10 w-full h-full flex flex-col justify-end bg-gradient-to-t from-black/85 via-black/40 to-black/20 text-[#FFFFFF]"
            >
              <div className="w-full max-w-[1440px] mx-auto px-5 sm:px-8 md:px-12 lg:px-16 pb-12 lg:pb-16">
                <div className="grid grid-cols-12 items-end gap-8">
                  <div className="col-span-5 flex flex-col justify-end">
                    <span
                      style={{ letterSpacing: "-0.015em" }}
                      className="cap-cover-reveal text-[15px] lg:text-[16px] font-medium text-white"
                    >
                      {sectionTag}
                    </span>
                  </div>
                  <div className="col-span-7 flex flex-col justify-end">
                    <h2
                      style={{ lineHeight: 1.08, letterSpacing: "-0.032em" }}
                      className="text-[28px] lg:text-[36px] xl:text-[42px] font-normal text-white max-w-[640px] overflow-visible"
                    >
                      <KineticChars
                        text="Design disciplines shaped to clarify brands and elevate digital products."
                        charClassName="cap-cover-char"
                      />
                    </h2>
                    <p
                      style={{ lineHeight: 1.48, letterSpacing: "-0.01em" }}
                      className="cap-cover-reveal mt-4 max-w-[460px] text-[14px] font-normal text-white/75"
                    >
                      {sectionSubtitle}
                    </p>
                    <div className="cap-cover-reveal mt-7">
                      <span
                        style={{ letterSpacing: "-0.01em" }}
                        className="text-[13px] font-normal text-white/85 inline-flex items-center gap-2.5"
                      >
                        <span>Scroll through disciplines</span>
                        <ArrowRight className="w-3.5 h-3.5 stroke-[1.7]" />
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div
              ref={coverDimmerRef}
              style={{ opacity: 0 }}
              className="absolute inset-0 z-20 bg-[#000000] pointer-events-none"
            />
          </div>
        </div>

        {/* Horizontal Discipline Cards Track */}
        <div className="absolute inset-0 z-20 overflow-hidden pointer-events-none">
          <div
            ref={cardsTrackRef}
            style={{ transform: "translate3d(110vw, 0, 0)", visibility: "hidden", opacity: 0 }}
            className="relative h-full w-max flex flex-row pointer-events-auto will-change-transform"
          >
            {items.map((item, idx) => {
              const fallback = getFallbackImage(item.title);
              const imgSrc =
                CAPABILITY_CARD_IMAGES[idx] ||
                resolveImageUrl(item.image || fallback, 1600, 86, item.title);
              const title = formatTitleCase(item.title);
              const { primaryTag, descriptor } = getCardMetadata(title, item.category, item.description);
              const isDarkCard = false;

              const cardBg = isDarkCard ? "bg-[#000000]" : "bg-[#FFFFFF]";
              const mediaBg = isDarkCard ? "bg-[#0D0D0D]" : "bg-[#F5F5F5]";
              const footerStyle = isDarkCard
                ? "bg-[#000000] text-[#FFFFFF] border-white/[0.14]"
                : "bg-[#FFFFFF] text-[#000000] border-black/[0.12]";
              const textPrimary = isDarkCard ? "text-[#FFFFFF]" : "text-[#000000]";
              const textMuted = isDarkCard ? "text-white/65" : "text-[#555555]";
              const borderSub = isDarkCard ? "border-white/[0.14]" : "border-black/[0.12]";
              const leftDivider = isDarkCard
                ? "border-l border-white/[0.14]"
                : "border-l border-black/[0.10]";

              return (
                <article
                  key={item.id || item.number || idx}
                  style={{ width: "min(60vw, calc((100vh - 148px) * 4 / 3))" }}
                  className={`cap-hcard relative h-full shrink-0 overflow-hidden ${cardBg} ${leftDivider}`}
                >
                  <div
                    style={{ aspectRatio: "4 / 3" }}
                    onClick={() => scrollToTarget("#work")}
                    data-cursor="project"
                    className={`cap-hcard-media absolute inset-x-0 top-0 w-full aspect-[4/3] z-10 overflow-hidden ${mediaBg} cursor-pointer`}
                  >
                    <ResponsiveImage
                      src={imgSrc}
                      alt={title}
                      loading="eager"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        const img = e.currentTarget;
                        if (!img.dataset.failed) {
                          img.dataset.failed = "true";
                          img.src = fallback;
                        }
                      }}
                      className="w-full h-full"
                      imgClassName="cap-hcard-img-inner will-change-transform"
                    />
                  </div>

                  <div
                    className={`cap-hcard-footer absolute inset-x-0 bottom-0 h-[75%] z-20 border-t ${footerStyle} will-change-transform`}
                  >
                    <div
                      style={{ height: "calc(100vh - min(45vw, calc(100vh - 148px)))", minHeight: "148px" }}
                      className="w-full px-6 md:px-9 lg:px-11 pt-5 md:pt-6 flex flex-col"
                    >
                      <div className={`cap-card-meta-reveal flex items-center pb-2.5 lg:pb-3 border-b ${borderSub}`}>
                        <span className={`text-[11.5px] lg:text-[12.5px] font-medium tracking-[-0.01em] ${textMuted}`}>
                          {primaryTag}
                        </span>
                      </div>

                      <div className="flex-1 flex items-center">
                        <div className="w-full flex items-end justify-between gap-6">
                          <h3
                            style={{ lineHeight: 0.94, letterSpacing: "-0.028em" }}
                            className={`shrink-0 text-[22px] md:text-[26px] lg:text-[28px] xl:text-[32px] font-normal whitespace-nowrap overflow-visible ${textPrimary}`}
                          >
                            <KineticChars text={title} charClassName="cap-title-char" />
                          </h3>
                          <p
                            style={{ lineHeight: 1.12, letterSpacing: "-0.01em" }}
                            className={`cap-card-meta-reveal min-w-0 text-right text-[11.5px] lg:text-[13px] font-normal whitespace-nowrap truncate ${textMuted}`}
                          >
                            {descriptor}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>

      {/* Mobile Sticky Fullscreen Curtain + Bottom-to-Top Stacking Cards */}
      <div
        className={`cap-mobile-root md:hidden relative w-full transition-colors duration-300 ${
          inverted ? "bg-[#000000] text-[#FFFFFF]" : "bg-[#FFFFFF] text-[#000000]"
        }`}
      >
        <div className="cap-mobile-cover sticky top-0 z-[5] w-full h-[100svh] mb-[26vh] overflow-hidden">
          <div className="cap-mobile-cover-scale relative w-full h-full overflow-hidden bg-[#000000] will-change-transform">
            <video
              src="/Salman-Khan-Showreel-1080p-silent.mp4"
              poster={coverImage}
              autoPlay
              loop
              muted
              playsInline
              preload="auto"
              aria-label={sectionTag}
              className="w-full h-full object-cover object-center pointer-events-none"
            />
            <div className="cap-mobile-cover-overlay absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/20 px-6 pt-16 pb-10 flex flex-col justify-end text-white">
              <span className="text-[12px] font-medium tracking-[-0.01em] text-white/90 mb-2">
                {sectionTag}
              </span>
              <h2 className="text-[28px] font-normal tracking-[-0.03em] leading-[1.1] text-white">
                Design disciplines shaped to clarify brands.
              </h2>
              <p className="mt-3 text-[13.5px] text-white/75 leading-relaxed max-w-[320px]">
                {sectionSubtitle}
              </p>
            </div>
          </div>
        </div>

        <div className="relative z-10 w-full pb-[18vh]">
          {items.map((item, idx) => {
            const fallback = getFallbackImage(item.title);
            const title = formatTitleCase(item.title);
            const { primaryTag, descriptor } = getCardMetadata(title, item.category, item.description);
            const dwellClass = idx < items.length - 1 ? "mb-[28vh]" : "";

            return (
              <article
                key={item.id || idx}
                style={{ zIndex: (idx + 1) * 10 }}
                className={`cap-mobile-card sticky top-0 ${dwellClass} w-full h-[100svh] min-h-[560px] flex flex-col justify-between bg-[#FFFFFF] text-[#000000] border-t border-black/[0.12] overflow-hidden`}
              >
                <div
                  aria-hidden="true"
                  className="cap-mobile-veil absolute inset-0 z-30 bg-black opacity-0 pointer-events-none"
                />

                <div
                  style={{ aspectRatio: "4 / 3" }}
                  onClick={() => scrollToTarget("#work")}
                  className="relative z-10 w-full aspect-[4/3] shrink-0 overflow-hidden cursor-pointer bg-[#F5F5F5]"
                >
                  <ResponsiveImage
                    src={
                      CAPABILITY_CARD_IMAGES[idx] ||
                      resolveImageUrl(item.image || fallback, 720, 82, item.title)
                    }
                    alt={title}
                    loading="eager"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      const img = e.currentTarget;
                      if (!img.dataset.failed) {
                        img.dataset.failed = "true";
                        img.src = fallback;
                      }
                    }}
                    className="w-full h-full"
                    imgClassName="cap-hcard-img-inner"
                  />
                </div>

                <div className="relative z-20 flex-1 px-6 pt-5 pb-8 flex flex-col justify-between bg-[#FFFFFF] border-t border-black/[0.10]">
                  <div className="flex items-center pb-3 border-b border-black/[0.10] text-[12px] font-medium text-[#555555]">
                    <span>{primaryTag}</span>
                  </div>

                  <div className="my-auto py-4 flex flex-col gap-2.5">
                    <h3 className="text-[28px] font-normal tracking-[-0.03em] leading-[1.06] text-[#000000]">
                      {title}
                    </h3>
                    <p className="text-[14px] leading-[1.45] text-[#555555] max-w-[320px]">
                      {descriptor}
                    </p>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
