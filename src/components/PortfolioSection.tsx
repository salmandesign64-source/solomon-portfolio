import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight } from "lucide-react";
import { useLayoutEffect, useMemo, useRef } from "react";
import {
  KINETIC_CHAR_INITIAL,
  KINETIC_CHAR_TO,
  KineticChars,
  ResponsiveImage,
} from "@/components/MotionPrimitives";
import { DEFAULT_PORTFOLIO_SECTION, DEFAULT_PROJECTS } from "@/data/defaults";
import { getFallbackImage, getSelectedWorkImage } from "@/lib/assets";
import { getProjectSlug, navigateWithImageTransition } from "@/lib/router";
import { SITE_MOTION, useThemeInverted } from "@/lib/theme";
import type { PortfolioSectionContent, Project } from "@/types/portfolio";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const CARD_LAYOUT_PRESETS = [
  { widthClass: "w-[35vw] lg:w-[32vw] max-w-[485px] min-w-[300px]", verticalOffsetClass: "-translate-y-[4vh]" },
  { widthClass: "w-[30vw] lg:w-[27vw] max-w-[410px] min-w-[270px]", verticalOffsetClass: "translate-y-[5vh]" },
  { widthClass: "w-[38vw] lg:w-[34vw] max-w-[520px] min-w-[320px]", verticalOffsetClass: "-translate-y-[2vh]" },
  { widthClass: "w-[33vw] lg:w-[30vw] max-w-[455px] min-w-[290px]", verticalOffsetClass: "-translate-y-[5vh]" },
  { widthClass: "w-[31vw] lg:w-[28vw] max-w-[425px] min-w-[275px]", verticalOffsetClass: "translate-y-[5vh]" },
  { widthClass: "w-[37vw] lg:w-[33vw] max-w-[505px] min-w-[310px]", verticalOffsetClass: "translate-y-[2vh]" },
  { widthClass: "w-[32vw] lg:w-[29vw] max-w-[440px] min-w-[280px]", verticalOffsetClass: "-translate-y-[4vh]" },
  { widthClass: "w-[35vw] lg:w-[31vw] max-w-[475px] min-w-[295px]", verticalOffsetClass: "translate-y-[4vh]" },
];

function splitSectionHeading(title: string) {
  const trimmed = title.trim();
  if (!trimmed || trimmed.toLowerCase() === "portfolio") {
    return { left: "SELECTED", right: "WORK" };
  }
  const words = trimmed.split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    const mid = Math.ceil(words.length / 2);
    return {
      left: words.slice(0, mid).join(" ").toUpperCase(),
      right: words.slice(mid).join(" ").toUpperCase(),
    };
  }
  return { left: "SELECTED", right: trimmed.toUpperCase() };
}

export function PortfolioSection({
  projects,
  sectionContent,
}: {
  projects?: Project[];
  sectionContent?: PortfolioSectionContent;
}) {
  const inverted = useThemeInverted();
  const config = sectionContent || DEFAULT_PORTFOLIO_SECTION;
  const sectionTitle = (config.sectionTitle || "Portfolio").trim();
  const maxItems = Math.max(8, Math.min(12, config.maxItems || 8));
  const bgColor = inverted ? "#000000" : (config.backgroundColor || "#ffffff").trim();
  const bgImage = (config.backgroundImageUrl || "").trim();
  const overlayOpacity = Math.max(0, Math.min(96, config.backgroundOverlayOpacity ?? 82));

  const displayProjects = useMemo(() => {
    const filterValid = (list: Project[]) =>
      list.filter((item) => {
        if (item.isPublished === false) return false;
        const lower = (item.title || "").trim().toLowerCase();
        return !(
          lower === "volrun" ||
          lower.includes("volrun") ||
          lower === "aurel" ||
          lower.includes("aurel")
        );
      });

    const source = Array.isArray(projects) && projects.length > 0 ? filterValid(projects) : [];
    const seen = new Set(source.map((p) => (p.title || "").trim().toLowerCase()));
    const result = [...source];

    if (result.length < maxItems) {
      for (const fallback of filterValid(DEFAULT_PROJECTS)) {
        if (result.length >= maxItems) break;
        const key = (fallback.title || "").trim().toLowerCase();
        if (!seen.has(key)) {
          seen.add(key);
          result.push(fallback);
        }
      }
    }
    return result.slice(0, maxItems);
  }, [projects, maxItems]);

  const { left: titleLeft, right: titleRight } = useMemo(
    () => splitSectionHeading(sectionTitle),
    [sectionTitle],
  );

  const sectionRef = useRef<HTMLElement | null>(null);
  const desktopPinRef = useRef<HTMLDivElement | null>(null);
  const leftWordRef = useRef<HTMLSpanElement | null>(null);
  const rightWordRef = useRef<HTMLSpanElement | null>(null);
  const galleryTrackRef = useRef<HTMLDivElement | null>(null);
  const blackSplitRef = useRef<HTMLDivElement | null>(null);
  const mobileWrapRef = useRef<HTMLDivElement | null>(null);
  const mobileTrackRef = useRef<HTMLDivElement | null>(null);
  const mobileLeftWordRef = useRef<HTMLSpanElement | null>(null);
  const mobileRightWordRef = useRef<HTMLSpanElement | null>(null);

  useLayoutEffect(() => {
    const sectionEl = sectionRef.current;
    const pinEl = desktopPinRef.current;
    if (!sectionEl || !pinEl || displayProjects.length === 0) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mm = gsap.matchMedia();

    const ctx = gsap.context(() => {
      mm.add("(min-width: 768px)", () => {
        const track = galleryTrackRef.current;
        const leftWord = leftWordRef.current;
        const rightWord = rightWordRef.current;
        const splitWrap = blackSplitRef.current;
        if (!track || !leftWord || !rightWord) return;

        const splitCols = splitWrap
          ? Array.from(splitWrap.querySelectorAll<HTMLElement>(".portfolio-black-split-col"))
          : [];
        const titleChars = Array.from(pinEl.querySelectorAll<HTMLElement>(".portfolio-title-char"));

        if (reducedMotion) {
          gsap.set([leftWord, rightWord], { x: 0, opacity: 1 });
          if (titleChars.length > 0) {
            gsap.set(titleChars, { opacity: 1, scaleY: 1, scaleX: 1, skewX: 0, rotate: 0, yPercent: 0 });
          }
          gsap.set(track, { x: 0, y: 0 });
          if (splitCols.length > 0) gsap.set(splitCols, { xPercent: 105 });
          return;
        }

        if (titleChars.length > 0) {
          gsap.set(titleChars, KINETIC_CHAR_INITIAL);
          let titleRevealed = false;
          const playTitleChars = () => {
            if (titleRevealed) return;
            titleRevealed = true;
            gsap.to(titleChars, {
              opacity: 1,
              duration: 0.34,
              stagger: 0.02,
              ease: "power2.out",
            });
            gsap.to(titleChars, {
              ...KINETIC_CHAR_TO,
              stagger: 0.02,
              duration: SITE_MOTION.charDuration,
            });
          };
          if (pinEl.getBoundingClientRect().top < window.innerHeight * 0.9) {
            playTitleChars();
          } else {
            ScrollTrigger.create({
              trigger: pinEl,
              start: "top 85%",
              once: true,
              onEnter: playTitleChars,
            });
          }
        }

        const stageW = pinEl.clientWidth || window.innerWidth;
        const stageH = pinEl.clientHeight || window.innerHeight;
        const getTrackW = () => track.scrollWidth || stageW * 3;
        const cards = Array.from(track.querySelectorAll<HTMLElement>(".diagonal-project-card"));
        const titleOffset = Math.round(stageW * 0.18);

        gsap.set(leftWord, { x: -titleOffset, opacity: 0, force3D: true });
        gsap.set(rightWord, { x: titleOffset, opacity: 0, force3D: true });

        const startX = stageW + Math.round(stageW * 0.12);
        const getEndX = () => -(getTrackW() + Math.round(stageW * 0.12));
        const diagonalY = Math.round(stageH * 0.2);
        gsap.set(track, { x: startX, y: 0, autoAlpha: 0, force3D: true });

        const colOffsets = [104, 104, 104, 104];
        splitCols.forEach((col, idx) => {
          gsap.set(col, { xPercent: colOffsets[idx] ?? 104 + idx * 24, force3D: true });
        });

        const masterTl = gsap.timeline();
        const galleryTl = gsap.timeline();

        galleryTl.fromTo(
          leftWord,
          { x: -titleOffset, opacity: 0 },
          { x: 0, opacity: 1, duration: 0.12, ease: "power3.out", force3D: true },
          0,
        );
        galleryTl.fromTo(
          rightWord,
          { x: titleOffset, opacity: 0 },
          { x: 0, opacity: 1, duration: 0.12, ease: "power3.out", force3D: true },
          0,
        );

        const trackStart = 0.13;
        const trackSpan = 0.55;
        galleryTl.to(
          track,
          { autoAlpha: 1, duration: 0.008, ease: "none", immediateRender: false },
          trackStart - 0.008,
        );
        galleryTl.fromTo(
          track,
          { x: startX, y: 0 },
          { x: getEndX, y: 0, duration: trackSpan, ease: "none", immediateRender: false, force3D: true },
          trackStart,
        );

        const totalTravel = Math.max(1, startX - getEndX());
        cards.forEach((card) => {
          const parent = card.parentElement;
          const left = parent ? parent.offsetLeft : card.offsetLeft;
          const width = (parent ? parent.offsetWidth : card.offsetWidth) || 380;
          const enterRatio = Math.max(0, (startX + left - stageW) / totalTravel);
          const leaveRatio = Math.min(1, (startX + left + width) / totalTravel);
          const lead = Math.max(0, enterRatio - 0.015);
          const tail = Math.min(1, leaveRatio + 0.015);
          const maxAvail = Math.max(0.05, (1 - lead) * trackSpan);
          const span = Math.min(maxAvail, Math.max(0.08, (tail - lead) * trackSpan));

          gsap.set(card, { y: diagonalY, force3D: true });
          galleryTl.fromTo(
            card,
            { y: diagonalY },
            { y: -diagonalY, duration: span, ease: "none", immediateRender: false, force3D: true },
            trackStart + lead * trackSpan,
          );
        });

        const titleExitX = () => -Math.round((pinEl.clientWidth || window.innerWidth) * 0.78);
        galleryTl.to(
          leftWord,
          { x: titleExitX, duration: 0.08, ease: "power2.inOut", immediateRender: false, force3D: true },
          0.68,
        );
        galleryTl.to(
          rightWord,
          { x: titleExitX, duration: 0.08, ease: "power2.inOut", immediateRender: false, force3D: true },
          0.71,
        );

        const baseFactor = Math.max(3.2, displayProjects.length * 0.4);
        const curtainDur = 0.62;
        const extraUnits = 0.22;
        const totalUnits = baseFactor + extraUnits;
        const galleryFraction = baseFactor / totalUnits;
        const curtainStart = 0.78 * galleryFraction;
        const curtainSpan = curtainDur / totalUnits;
        const curtainEnd = curtainStart + curtainSpan;

        masterTl.add(galleryTl, 0);
        galleryTl.duration(0.84 * galleryFraction);

        const colStagger = curtainSpan * 0.12;
        const colDur = curtainSpan - colStagger * Math.max(0, splitCols.length - 1);
        splitCols.forEach((col, idx) => {
          masterTl.fromTo(
            col,
            { xPercent: colOffsets[idx] ?? 104 },
            { xPercent: 0, duration: colDur, ease: "power2.inOut", immediateRender: false, force3D: true },
            curtainStart + idx * colStagger,
          );
        });
        masterTl.to({}, { duration: Math.max(0.02, 1 - curtainEnd) }, curtainEnd);

        const getScrollLength = () =>
          Math.round(window.innerHeight * (Math.max(3.2, displayProjects.length * 0.4) + extraUnits));
        const applyEndState = () => {
          const exitX = titleExitX();
          gsap.set([leftWord, rightWord], { x: exitX, force3D: true });
          if (splitCols.length > 0) gsap.set(splitCols, { xPercent: 0, force3D: true });
        };

        ScrollTrigger.create({
          trigger: pinEl,
          pin: true,
          pinSpacing: true,
          scrub: true,
          refreshPriority: 0,
          start: "top top",
          end: () => `+=${getScrollLength()}`,
          animation: masterTl,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onLeave: () => {
            applyEndState();
            sectionEl.style.visibility = "hidden";
            window.dispatchEvent(new CustomEvent("work-curtain-cleared"));
          },
          onEnterBack: () => {
            sectionEl.style.visibility = "visible";
            window.dispatchEvent(new CustomEvent("work-curtain-restored"));
          },
        });
      });

      mm.add("(max-width: 767px)", () => {
        const mobilePin = mobileWrapRef.current;
        const mobileTrack = mobileTrackRef.current;
        const left = mobileLeftWordRef.current;
        const right = mobileRightWordRef.current;
        if (!mobilePin || !mobileTrack || !left || !right) return;

        const mobileTitleChars = Array.from(mobilePin.querySelectorAll<HTMLElement>(".portfolio-mobile-char"));
        const cards = Array.from(mobileTrack.querySelectorAll<HTMLElement>(".mobile-diagonal-project-card"));

        if (reducedMotion) {
          gsap.set([left, right], { x: 0, opacity: 1 });
          if (mobileTitleChars.length > 0) {
            gsap.set(mobileTitleChars, { opacity: 1, scaleY: 1, scaleX: 1, skewX: 0, rotate: 0, yPercent: 0 });
          }
          gsap.set(mobileTrack, { x: 0, y: 0, autoAlpha: 1 });
          cards.forEach((card) => gsap.set(card, { y: 0 }));
          return;
        }

        if (mobileTitleChars.length > 0) {
          gsap.set(mobileTitleChars, KINETIC_CHAR_INITIAL);
          const playMobileChars = () => {
            gsap.to(mobileTitleChars, {
              opacity: 1,
              duration: 0.32,
              stagger: 0.018,
              ease: "power2.out",
            });
            gsap.to(mobileTitleChars, {
              ...KINETIC_CHAR_TO,
              stagger: 0.018,
              duration: SITE_MOTION.charDuration,
            });
          };
          ScrollTrigger.create({
            trigger: mobilePin,
            start: "top 86%",
            once: true,
            onEnter: playMobileChars,
          });
        }

        const stageW = mobilePin.clientWidth || window.innerWidth;
        const stageH = mobilePin.clientHeight || window.innerHeight;
        const getTrackW = () => mobileTrack.scrollWidth || stageW * 3;
        const titleOffset = Math.round(stageW * 0.2);

        gsap.set(left, { x: -titleOffset, opacity: 0, force3D: true });
        gsap.set(right, { x: titleOffset, opacity: 0, force3D: true });

        const startX = stageW + Math.round(stageW * 0.08);
        const getEndX = () => -(getTrackW() + Math.round(stageW * 0.08));
        const diagonalY = Math.round(stageH * 0.16);
        gsap.set(mobileTrack, { x: startX, y: 0, autoAlpha: 0, force3D: true });

        const mobileTl = gsap.timeline();
        mobileTl.fromTo(
          left,
          { x: -titleOffset, opacity: 0 },
          { x: 0, opacity: 1, duration: 0.14, ease: "power3.out", force3D: true },
          0,
        );
        mobileTl.fromTo(
          right,
          { x: titleOffset, opacity: 0 },
          { x: 0, opacity: 1, duration: 0.14, ease: "power3.out", force3D: true },
          0,
        );

        const trackStart = 0.14;
        const trackSpan = 0.72;
        mobileTl.to(
          mobileTrack,
          { autoAlpha: 1, duration: 0.01, ease: "none", immediateRender: false },
          trackStart - 0.01,
        );
        mobileTl.fromTo(
          mobileTrack,
          { x: startX, y: 0 },
          { x: getEndX, y: 0, duration: trackSpan, ease: "none", immediateRender: false, force3D: true },
          trackStart,
        );

        const totalTravel = Math.max(1, startX - getEndX());
        cards.forEach((card) => {
          const parent = card.parentElement;
          const cardLeft = parent ? parent.offsetLeft : card.offsetLeft;
          const cardW = (parent ? parent.offsetWidth : card.offsetWidth) || 260;
          const enterRatio = Math.max(0, (startX + cardLeft - stageW) / totalTravel);
          const leaveRatio = Math.min(1, (startX + cardLeft + cardW) / totalTravel);
          const lead = Math.max(0, enterRatio - 0.015);
          const tail = Math.min(1, leaveRatio + 0.015);
          const maxAvail = Math.max(0.05, (1 - lead) * trackSpan);
          const span = Math.min(maxAvail, Math.max(0.1, (tail - lead) * trackSpan));

          gsap.set(card, { y: diagonalY, force3D: true });
          mobileTl.fromTo(
            card,
            { y: diagonalY },
            { y: -diagonalY, duration: span, ease: "none", immediateRender: false, force3D: true },
            trackStart + lead * trackSpan,
          );
        });

        const exitX = () => -Math.round((mobilePin.clientWidth || window.innerWidth) * 0.75);
        mobileTl.to(
          left,
          { x: exitX, opacity: 0.15, duration: 0.1, ease: "power2.inOut", immediateRender: false, force3D: true },
          0.86,
        );
        mobileTl.to(
          right,
          { x: exitX, opacity: 0.15, duration: 0.1, ease: "power2.inOut", immediateRender: false, force3D: true },
          0.89,
        );

        const getMobileScrollLen = () =>
          Math.round(window.innerHeight * Math.max(2.6, displayProjects.length * 0.36));

        ScrollTrigger.create({
          trigger: mobilePin,
          pin: true,
          pinSpacing: true,
          scrub: true,
          refreshPriority: 0,
          start: "top top",
          end: () => `+=${getMobileScrollLen()}`,
          animation: mobileTl,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        });
      });
    }, sectionRef);

    let unmounted = false;
    const rafId = requestAnimationFrame(() => {
      if (!unmounted) ScrollTrigger.refresh();
    });
    document.fonts?.ready?.then(() => {
      if (!unmounted) ScrollTrigger.refresh();
    });

    let resizeTimer: ReturnType<typeof setTimeout>;
    const onResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => ScrollTrigger.refresh(), 150);
    };
    window.addEventListener("resize", onResize, { passive: true });

    return () => {
      unmounted = true;
      clearTimeout(resizeTimer);
      window.removeEventListener("resize", onResize);
      cancelAnimationFrame(rafId);
      mm.revert();
      ctx.revert();
    };
  }, [displayProjects]);

  if (displayProjects.length === 0) return null;

  return (
    <section
      id="work"
      ref={sectionRef}
      data-nav-theme={inverted ? "dark" : "light"}
      style={{ backgroundColor: bgColor, isolation: "isolate" }}
      className={`relative z-30 w-full font-['Inter_Tight',sans-serif] overflow-x-clip transition-colors duration-300 ${
        inverted ? "bg-[#000000] text-[#FFFFFF]" : "bg-[#ffffff] text-[#121212]"
      }`}
    >
      <div id="projects" className="absolute top-0 left-0 pointer-events-none" />

      {bgImage && (
        <div aria-hidden="true" className="absolute inset-0 z-[1] pointer-events-none">
          <img
            src={bgImage}
            alt=""
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center"
          />
          <div
            style={{ backgroundColor: bgColor, opacity: overlayOpacity / 100 }}
            className="absolute inset-0"
          />
        </div>
      )}

      {/* Desktop Pinned Horizontal Diagonal Gallery + Row Curtain Exit */}
      <div
        ref={desktopPinRef}
        style={{ backgroundColor: bgColor, isolation: "isolate" }}
        className="portfolio-bg-target hidden md:block relative w-full h-screen min-h-[640px] overflow-hidden select-none"
      >
        <div
          id="portfolio-sticky-container"
          style={{ mixBlendMode: "difference" }}
          className="absolute inset-0 z-30 flex items-center justify-center pointer-events-none select-none"
        >
          <h2
            id="portfolio-title"
            style={{ color: "#ffffff", lineHeight: 0.95, letterSpacing: "-0.03em" }}
            className="text-white uppercase font-['Inter_Tight',sans-serif] text-[48px] lg:text-[64px] font-normal text-center px-6 flex flex-col items-center"
          >
            <span ref={leftWordRef} className="block will-change-transform">
              <KineticChars text={titleLeft} charClassName="portfolio-title-char" nowrapLines />
            </span>
            <span ref={rightWordRef} className="block will-change-transform">
              <KineticChars text={titleRight} charClassName="portfolio-title-char" nowrapLines />
            </span>
          </h2>
        </div>

        <div className="absolute inset-0 z-10 flex items-center pointer-events-none">
          <div
            ref={galleryTrackRef}
            id="portfolio-gallery-cards"
            className="relative flex flex-row items-center gap-28 md:gap-40 lg:gap-48 xl:gap-56 w-max pr-28 pointer-events-auto will-change-transform"
          >
            {displayProjects.map((project, idx) => {
              const preset = CARD_LAYOUT_PRESETS[idx % CARD_LAYOUT_PRESETS.length];
              const slug = getProjectSlug(project);
              const imageSrc = getSelectedWorkImage(project.title, idx);
              const fallbackImg = getFallbackImage(project.title);

              return (
                <div
                  key={project.id || idx}
                  className={`shrink-0 ${preset.widthClass} ${preset.verticalOffsetClass}`}
                >
                  <a
                    href={`/projects/${slug}`}
                    data-cursor="project"
                    aria-label={`Open ${project.title} case study`}
                    title={project.title}
                    onClick={(e) => {
                      e.preventDefault();
                      const mediaEl = e.currentTarget.querySelector(`[data-transition-card="${slug}"]`);
                      navigateWithImageTransition({
                        targetPath: `/projects/${slug}`,
                        imageSrc,
                        slug,
                        title: project.title,
                        element: mediaEl,
                      });
                    }}
                    className="diagonal-project-card group relative w-full block cursor-pointer select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-black"
                  >
                    <div
                      data-transition-card={slug}
                      style={{ aspectRatio: "4 / 3" }}
                      className={`relative w-full aspect-[4/3] overflow-hidden rounded-none shadow-[0_14px_34px_rgba(0,0,0,0.12)] group-hover:shadow-[0_22px_48px_rgba(0,0,0,0.2)] transition-shadow duration-500 ${
                        inverted ? "bg-[#141414]" : "bg-[#F5F5F5]"
                      }`}
                    >
                      <div className="parallax-project-img-layer w-full h-full">
                        <ResponsiveImage
                          src={imageSrc}
                          alt={project.title}
                          fit="cover"
                          loading="eager"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          onError={(e) => {
                            const img = e.currentTarget;
                            if (!img.dataset.failed) {
                              img.dataset.failed = "true";
                              img.src = fallbackImg;
                            }
                          }}
                          style={{ aspectRatio: "4 / 3" }}
                          className="w-full h-full rounded-none"
                          imgClassName="transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
                        />
                      </div>

                      <div className="absolute inset-0 z-10 flex items-end justify-between p-4 lg:p-5 bg-gradient-to-t from-black/80 via-black/30 to-transparent opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]">
                        <div className="flex flex-col translate-y-2 group-hover:translate-y-0 group-focus-visible:translate-y-0 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]">
                          <span className="text-[15px] lg:text-[18px] font-normal tracking-[-0.02em] text-white">
                            {project.title}
                          </span>
                        </div>
                        <ArrowUpRight className="w-4 h-4 stroke-[1.7] text-white/90 shrink-0 translate-y-2 group-hover:translate-y-0 group-focus-visible:translate-y-0 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]" />
                      </div>
                    </div>
                  </a>
                </div>
              );
            })}
          </div>
        </div>

        {/* 4-Row Horizontal Split Curtain Transition */}
        <div
          ref={blackSplitRef}
          aria-hidden="true"
          className="hidden md:flex flex-col absolute inset-0 z-50 pointer-events-none overflow-hidden"
        >
          {[0, 1, 2, 3].map((row) => (
            <div key={row} className="flex-1 relative w-full">
              <div
                className={`portfolio-black-split-col absolute -top-[2px] -bottom-[2px] -left-[3%] -right-[3%] will-change-transform transition-colors duration-300 ${
                  inverted ? "bg-[#FFFFFF]" : "bg-[#000000]"
                }`}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Mobile Pinned Split Title + Diagonal Gallery (No Right Curtain Grid) */}
      <div
        ref={mobileWrapRef}
        style={{ backgroundColor: bgColor, isolation: "isolate" }}
        className="portfolio-bg-target md:hidden relative w-full h-[100svh] min-h-[560px] overflow-hidden select-none"
      >
        <div
          style={{ mixBlendMode: "difference" }}
          className="absolute inset-0 z-30 flex items-center justify-center pointer-events-none select-none"
        >
          <h2
            style={{ color: "#ffffff", lineHeight: 0.95, letterSpacing: "-0.03em" }}
            className="text-white uppercase font-['Inter_Tight',sans-serif] text-[38px] sm:text-[46px] font-normal text-center px-4 flex flex-col items-center"
          >
            <span ref={mobileLeftWordRef} className="mobile-split-left block">
              <KineticChars text={titleLeft} charClassName="portfolio-mobile-char" nowrapLines />
            </span>
            <span ref={mobileRightWordRef} className="mobile-split-right block">
              <KineticChars text={titleRight} charClassName="portfolio-mobile-char" nowrapLines />
            </span>
          </h2>
        </div>

        <div className="absolute inset-0 z-10 flex items-center pointer-events-none">
          <div
            ref={mobileTrackRef}
            className="relative flex flex-row items-center gap-16 w-max pr-16 pointer-events-auto will-change-transform"
          >
            {displayProjects.map((project, idx) => {
              const slug = getProjectSlug(project);
              const imageSrc = getSelectedWorkImage(project.title, idx);
              const fallbackImg = getFallbackImage(project.title);
              const offsetClass = idx % 2 === 0 ? "-translate-y-[3vh]" : "translate-y-[4vh]";

              return (
                <div
                  key={project.id || idx}
                  className={`shrink-0 w-[74vw] max-w-[300px] ${offsetClass}`}
                >
                  <a
                    href={`/projects/${slug}`}
                    aria-label={`Open ${project.title} case study`}
                    title={project.title}
                    onClick={(e) => {
                      e.preventDefault();
                      const mediaEl = e.currentTarget.querySelector(`[data-transition-card="${slug}"]`);
                      navigateWithImageTransition({
                        targetPath: `/projects/${slug}`,
                        imageSrc,
                        slug,
                        title: project.title,
                        element: mediaEl,
                      });
                    }}
                    className="mobile-diagonal-project-card group relative w-full block cursor-pointer select-none focus-visible:ring-2 focus-visible:ring-black"
                  >
                    <div
                      data-transition-card={slug}
                      style={{ aspectRatio: "4 / 3" }}
                      className={`relative w-full aspect-[4/3] overflow-hidden rounded-none shadow-[0_14px_34px_rgba(0,0,0,0.12)] ${
                        inverted ? "bg-[#141414]" : "bg-[#F5F5F5]"
                      }`}
                    >
                      <ResponsiveImage
                        src={imageSrc}
                        alt={project.title}
                        fit="cover"
                        loading="eager"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          const img = e.currentTarget;
                          if (!img.dataset.failed) {
                            img.dataset.failed = "true";
                            img.src = fallbackImg;
                          }
                        }}
                        style={{ aspectRatio: "4 / 3" }}
                        className="w-full h-full rounded-none"
                      />
                      <div className="absolute inset-0 z-10 flex items-end justify-between p-4 bg-gradient-to-t from-black/80 via-black/25 to-transparent opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 group-active:opacity-100 transition-opacity duration-200">
                        <span className="text-[15px] font-normal tracking-[-0.02em] text-white">
                          {project.title}
                        </span>
                        <ArrowUpRight className="w-4 h-4 stroke-[1.7] text-white/90 shrink-0" />
                      </div>
                    </div>
                  </a>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
