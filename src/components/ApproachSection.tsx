import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowDown } from "lucide-react";
import { useEffect, useRef } from "react";
import {
  KINETIC_CHAR_INITIAL,
  KINETIC_CHAR_TO,
  KineticChars,
  KineticText,
  ResponsiveImage,
} from "@/components/MotionPrimitives";
import approach1Img from "@/assets/approach-1.jpg";
import approach2Img from "@/assets/approach-2.jpg";
import approach3Img from "@/assets/approach-3.jpg";
import approach4Img from "@/assets/approach-4.jpg";
import { DEFAULT_APPROACH } from "@/data/defaults";
import { getFallbackImage } from "@/lib/assets";
import { scrollToTarget } from "@/lib/smoothScroll";
import { SITE_MOTION, useThemeInverted } from "@/lib/theme";
import type { ApproachContent } from "@/types/portfolio";

const APPROACH_STEP_IMAGES = [
  approach1Img,
  approach2Img,
  approach3Img,
  approach4Img,
];

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export function ApproachSection({ content }: { content?: ApproachContent }) {
  const data = content || DEFAULT_APPROACH;
  const inverted = useThemeInverted();
  const steps = data.steps?.length ? data.steps : DEFAULT_APPROACH.steps;
  const sectionLabel = data.sectionLabel || DEFAULT_APPROACH.sectionLabel;
  const headlineLine1 = (data.headlineLine1 || DEFAULT_APPROACH.headlineLine1).toUpperCase();
  const headlineLine2 = (data.headlineLine2 || DEFAULT_APPROACH.headlineLine2).toUpperCase();
  const description = data.description || DEFAULT_APPROACH.description;
  const rawBg = (data.backgroundColor || "#000000").trim();
  const baseDarkBg = ["#ffffff", "#f7f7f7", "#0a0a0a", "#050505", "#121212"].includes(
    rawBg.toLowerCase(),
  )
    ? "#000000"
    : rawBg;
  const bgColor = inverted ? "#FFFFFF" : baseDarkBg;
  const primaryTextClass = inverted ? "text-[#0A0A0A]" : "text-white";
  const eyebrowTextClass = inverted ? "text-black/45" : "text-white/50";
  const secondaryHeadlineClass = inverted ? "text-black/38" : "text-white/45";
  const bodyTextClass = inverted ? "text-[#555555]" : "text-white/70";
  const cueTextClass = inverted
    ? "text-[#333333] hover:text-[#000000]"
    : "text-white/75 hover:text-[#FFFFFF]";
  const borderHairlineClass = inverted ? "border-black/[0.10]" : "border-white/[0.14]";
  const dividerBorderClass = inverted ? "border-black/[0.10]" : "border-white/[0.12]";
  const subtleBorderClass = inverted ? "border-black/[0.08]" : "border-white/[0.08]";
  const visualBgClass = inverted ? "bg-[#F5F5F5]" : "bg-[#0D0D0D]";
  const veilBgClass = inverted ? "bg-[#FFFFFF]" : "bg-black";
  const navTheme = inverted ? "light" : "dark";
  const bgImage = (data.backgroundImageUrl || "").trim();
  const overlayOpacity = Math.max(0, Math.min(96, data.backgroundOverlayOpacity ?? 75));

  const sectionRef = useRef<HTMLElement | null>(null);
  const introStickyRef = useRef<HTMLDivElement | null>(null);
  const introInnerRef = useRef<HTMLDivElement | null>(null);
  const chaptersWrapRef = useRef<HTMLDivElement | null>(null);
  const mobileWrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const sectionEl = sectionRef.current;
    if (!sectionEl) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      if (introInnerRef.current) gsap.set(introInnerRef.current, { opacity: 1 });
      sectionEl.querySelectorAll(".approach-cover-reveal").forEach((el) => {
        gsap.set(el, { opacity: 1, y: 0 });
      });
      sectionEl.querySelectorAll(".approach-intro-char").forEach((el) => {
        gsap.set(el, { opacity: 1, scaleY: 1, scaleX: 1, skewX: 0, rotate: 0, yPercent: 0 });
      });
      return;
    }

    const mm = gsap.matchMedia();
    const observers: IntersectionObserver[] = [];

    const ctx = gsap.context(() => {
      mm.add("(min-width: 768px)", () => {
        const introSticky = introStickyRef.current;
        const introInner = introInnerRef.current;
        const chaptersWrap = chaptersWrapRef.current;
        if (!chaptersWrap) return;

        let removeWorkListeners: (() => void) | null = null;

        if (introSticky && introInner) {
          const coverReveals = Array.from(introSticky.querySelectorAll(".approach-cover-reveal"));
          const introChars = Array.from(introSticky.querySelectorAll(".approach-intro-char"));

          if (coverReveals.length > 0) gsap.set(coverReveals, { opacity: 0, y: 16, force3D: true });
          if (introChars.length > 0) gsap.set(introChars, KINETIC_CHAR_INITIAL);

          const introTl = gsap.timeline({ paused: true });

          if (introChars.length > 0) {
            const charStagger = Math.min(0.016, 0.56 / Math.max(1, introChars.length));
            introTl.to(
              introChars,
              {
                opacity: 1,
                duration: 0.34,
                stagger: charStagger,
                ease: "power2.out",
              },
              0,
            );
            introTl.to(
              introChars,
              {
                ...KINETIC_CHAR_TO,
                duration: SITE_MOTION.charDuration,
                ease: SITE_MOTION.gsapCharEase,
                stagger: charStagger,
              },
              0,
            );
          }

          if (coverReveals.length > 0) {
            introTl.to(
              coverReveals,
              {
                opacity: 1,
                y: 0,
                duration: 0.65,
                stagger: 0.12,
                ease: SITE_MOTION.gsapEntranceEase,
                force3D: true,
              },
              0.12,
            );
          }

          let hasPlayed = false;
          const playIntro = () => {
            if (hasPlayed) return;
            hasPlayed = true;
            introTl.restart();
          };
          const resetIntro = () => {
            hasPlayed = false;
            introTl.pause(0);
          };

          const st = ScrollTrigger.create({
            trigger: sectionEl,
            start: "top top",
            end: "bottom top",
            refreshPriority: -2,
            invalidateOnRefresh: true,
            onEnter: playIntro,
            onEnterBack: () => {
              hasPlayed = true;
              introTl.progress(1);
            },
            onLeaveBack: resetIntro,
          });

          window.addEventListener("work-curtain-cleared", playIntro);
          window.addEventListener("work-curtain-restored", resetIntro);
          removeWorkListeners = () => {
            window.removeEventListener("work-curtain-cleared", playIntro);
            window.removeEventListener("work-curtain-restored", resetIntro);
            st.kill();
          };

          if (st.isActive || sectionEl.getBoundingClientRect().top <= 0) {
            playIntro();
          }

          const introRecede = introSticky.querySelectorAll(".approach-intro-recede");
          if (introRecede.length > 0) {
            gsap.fromTo(
              introRecede,
              { y: 0, opacity: 1 },
              {
                y: -24,
                opacity: 0.35,
                ease: "none",
                immediateRender: false,
                scrollTrigger: {
                  trigger: chaptersWrap,
                  start: "top bottom",
                  end: "top top",
                  scrub: true,
                  refreshPriority: -1,
                  invalidateOnRefresh: true,
                },
              },
            );
          }
        }

        const panels = Array.from(
          chaptersWrap.querySelectorAll<HTMLElement>(".approach-chapter-panel"),
        );
        if (panels.length === 0) return;

        panels.forEach((panel, idx) => {
          const nextPanel = panels[idx + 1] ?? null;
          const inner = panel.querySelector(".approach-chapter-inner");
          const veil = panel.querySelector(".approach-chapter-veil");
          const stepNum = panel.querySelector(".approach-step-num");
          const stepCat = panel.querySelector(".approach-step-cat");
          const stepChars = Array.from(panel.querySelectorAll(".approach-step-char"));
          const stepVisual = panel.querySelector(".approach-step-visual");

          if (inner) {
            gsap.set(inner, {
              y: 0,
              scale: 1,
              rotate: 0,
              opacity: 1,
              transformOrigin: "center center",
            });
          }
          if (veil) gsap.set(veil, { opacity: 0 });
          if (stepCat) gsap.set(stepCat, { opacity: 0, y: 16 });
          if (stepChars.length > 0) gsap.set(stepChars, KINETIC_CHAR_INITIAL);
          if (stepVisual) gsap.set(stepVisual, { opacity: 0, y: 24, scale: 0.98 });

          const enterTl = gsap.timeline({ paused: true });
          if (stepCat) {
            enterTl.to(
              stepCat,
              { opacity: 1, y: 0, duration: 0.8, ease: SITE_MOTION.gsapEntranceEase },
              0.12,
            );
          }
          if (stepChars.length > 0) {
            const stepStagger = Math.min(0.018, 0.72 / Math.max(1, stepChars.length));
            enterTl.to(
              stepChars,
              { opacity: 1, duration: 0.42, stagger: stepStagger, ease: "power2.out" },
              0.22,
            );
            enterTl.to(
              stepChars,
              {
                ...KINETIC_CHAR_TO,
                duration: SITE_MOTION.charDuration,
                ease: SITE_MOTION.gsapCharEase,
                stagger: stepStagger,
              },
              0.22,
            );
          }
          if (stepVisual) {
            enterTl.to(
              stepVisual,
              { opacity: 1, y: 0, scale: 1, duration: 0.9, ease: SITE_MOTION.gsapEntranceEase },
              0.32,
            );
          }

          if ("IntersectionObserver" in window) {
            const obs = new IntersectionObserver(
              (entries) => {
                entries.forEach((entry) => {
                  if (entry.isIntersecting) {
                    enterTl.play();
                    obs.disconnect();
                  }
                });
              },
              { threshold: 0.22, rootMargin: "0px" },
            );
            obs.observe(panel);
            observers.push(obs);
          } else {
            enterTl.play();
          }

          if (stepNum) {
            gsap.fromTo(
              stepNum,
              { y: 28 },
              {
                y: 0,
                ease: "power1.out",
                scrollTrigger: {
                  trigger: panel,
                  start: "top bottom",
                  end: "top 18%",
                  scrub: 0.45,
                  refreshPriority: -1,
                  invalidateOnRefresh: true,
                },
              },
            );
          }

          const tiltAngle = idx % 2 === 0 ? -1.8 : 1.8;
          const nextOverlay = nextPanel ?? sectionEl.nextElementSibling;
          if (nextOverlay && veil) {
            gsap.fromTo(
              veil,
              { opacity: 0 },
              {
                opacity: 0.46,
                ease: "power1.inOut",
                immediateRender: false,
                scrollTrigger: {
                  trigger: nextOverlay,
                  start: "top bottom",
                  end: "top top",
                  scrub: 0.45,
                  refreshPriority: -1,
                  invalidateOnRefresh: true,
                },
              },
            );
          }
          if (nextOverlay && inner) {
            gsap.fromTo(
              inner,
              { y: 0, scale: 1, rotate: 0, opacity: 1 },
              {
                y: -34,
                scale: 0.94,
                rotate: tiltAngle,
                opacity: 0.58,
                ease: "power1.inOut",
                immediateRender: false,
                scrollTrigger: {
                  trigger: nextOverlay,
                  start: "top bottom",
                  end: "top top",
                  scrub: 0.45,
                  refreshPriority: -1,
                  invalidateOnRefresh: true,
                },
              },
            );
          }
        });

        return () => {
          removeWorkListeners?.();
        };
      });

      mm.add("(max-width: 767px)", () => {
        const mobileWrap = mobileWrapRef.current;
        if (!mobileWrap) return;
        Array.from(mobileWrap.querySelectorAll(".approach-mobile-step")).forEach((stepEl) => {
          const reveals = stepEl.querySelectorAll(".approach-mobile-reveal");
          if (reveals.length === 0) return;
          gsap.set(reveals, { opacity: 0, y: 20 });
          gsap.to(reveals, {
            opacity: 1,
            y: 0,
            duration: SITE_MOTION.textRevealDuration,
            stagger: 0.1,
            ease: SITE_MOTION.gsapEntranceEase,
            scrollTrigger: {
              trigger: stepEl,
              start: "top 82%",
              toggleActions: "play none none none",
            },
          });
        });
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
      observers.forEach((o) => o.disconnect());
      mm.revert();
      ctx.revert();
    };
  }, [steps.length]);

  return (
    <section
      id="approach"
      ref={sectionRef}
      data-nav-theme={navTheme}
      aria-label={sectionLabel || "My Approach"}
      style={{ backgroundColor: bgColor }}
      className={`relative z-20 md:-mt-[100vh] w-full ${primaryTextClass} font-['Inter_Tight',sans-serif] select-none overflow-x-clip transition-colors duration-300`}
    >
      {/* Desktop Sticky Asymmetrical Editorial Intro */}
      <div
        ref={introStickyRef}
        data-nav-theme={navTheme}
        style={{ backgroundColor: bgColor }}
        className={`hidden md:flex md:flex-col md:justify-between md:sticky md:top-0 md:mb-[45vh] z-[5] w-full min-h-[680px] h-screen ${primaryTextClass} overflow-hidden transition-colors duration-300`}
      >
        <div
          ref={introInnerRef}
          className="approach-intro-recede relative z-10 flex-1 flex items-center w-full max-w-[1440px] mx-auto px-5 sm:px-8 md:px-12 lg:px-16 pt-20 pb-8 will-change-transform"
        >
          <div className="w-full flex flex-col">
            <span
              style={{ letterSpacing: "0.16em" }}
              className={`approach-cover-reveal mb-6 lg:mb-8 text-[11px] sm:text-[11.5px] font-medium uppercase ${eyebrowTextClass} will-change-transform`}
            >
              {sectionLabel || "My Approach"}
            </span>

            <h2
              style={{
                lineHeight: 0.98,
                letterSpacing: "-0.04em",
                fontSize: "clamp(1.95rem, 5.9vw, 5.5rem)",
              }}
              className={`w-full font-light uppercase ${primaryTextClass} overflow-visible`}
            >
              <KineticChars text={headlineLine1} charClassName="approach-intro-char" nowrapLines />
              {headlineLine2 && (
                <span className={`block ${secondaryHeadlineClass}`}>
                  <KineticChars text={headlineLine2} charClassName="approach-intro-char" nowrapLines />
                </span>
              )}
            </h2>

            <div className="mt-10 lg:mt-14 grid grid-cols-12">
              <div className="col-span-12 md:col-start-8 md:col-span-5 lg:col-start-8 lg:col-span-4 flex md:justify-end">
                <p
                  style={{ lineHeight: 1.55, letterSpacing: "-0.01em" }}
                  className={`approach-cover-reveal max-w-[330px] text-[13.5px] lg:text-[14px] font-normal ${bodyTextClass} will-change-transform`}
                >
                  {description}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Subtle Bottom Structural Divider & Downward Scroll Cue */}
        <div className="approach-cover-reveal approach-intro-recede relative z-10 w-full max-w-[1440px] mx-auto px-5 sm:px-8 md:px-12 lg:px-16 pb-7 lg:pb-9 will-change-transform">
          <div className={`pt-5 border-t ${dividerBorderClass} flex items-center justify-end`}>
            <button
              type="button"
              id="approach-scroll-process-button"
              onClick={() => {
                if (chaptersWrapRef.current) {
                  scrollToTarget(chaptersWrapRef.current);
                }
              }}
              style={{ fontFamily: "'Inter Tight', sans-serif", letterSpacing: "-0.01em" }}
              className={`group inline-flex items-center gap-2 text-[12.5px] font-normal transition-colors duration-300 cursor-pointer whitespace-nowrap focus:outline-none focus-visible:ring-1 focus-visible:ring-current ${cueTextClass}`}
            >
              <span>Scroll through process</span>
              <ArrowDown className="w-3.5 h-3.5 stroke-[1.6] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0.5 shrink-0" />
            </button>
          </div>
        </div>
      </div>

      {/* Desktop Sticky Stacking Chapters */}
      <div
        ref={chaptersWrapRef}
        className="hidden md:block relative z-10 w-full"
      >
        {steps.map((step, idx) => {
          const fallbackImg = getFallbackImage(step.title);
          const imgSrc = APPROACH_STEP_IMAGES[idx % APPROACH_STEP_IMAGES.length];
          const dwellSpacing = idx < steps.length - 1 ? "md:mb-[55vh]" : "";

          return (
            <article
              key={step.id || step.number || idx}
              style={{ zIndex: (idx + 1) * 10, backgroundColor: bgColor }}
              className={`approach-chapter-panel sticky top-0 ${dwellSpacing} w-full min-h-[680px] h-screen overflow-hidden flex flex-col ${primaryTextClass} border-t ${borderHairlineClass} transition-colors duration-300`}
            >
              {bgImage && (
                <div aria-hidden="true" className="absolute inset-0 z-0 pointer-events-none">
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

              <div
                aria-hidden="true"
                className={`approach-chapter-veil absolute inset-0 ${veilBgClass} opacity-0 pointer-events-none z-20`}
              />

              <div className="approach-chapter-inner relative z-10 w-full max-w-[1440px] mx-auto px-5 sm:px-8 md:px-12 lg:px-16 flex-1 flex flex-col will-change-transform">
                <div
                  style={{ backgroundColor: bgColor }}
                  className="flex-1 grid grid-cols-12 transition-colors duration-300"
                >
                  <div className="col-span-5 pt-20 md:pt-24 pb-10 lg:pr-10 flex flex-col justify-start">
                    <div className="overflow-hidden pt-1">
                      <span
                        style={{ fontFamily: "'Inter Tight', sans-serif" }}
                        className={`approach-step-num block text-[40px] font-semibold tracking-[-0.025em] leading-[1.05] ${primaryTextClass} tabular-nums will-change-transform`}
                      >
                        {step.number}
                      </span>
                    </div>
                  </div>

                  <div className="col-span-7 px-6 sm:px-8 lg:px-10 pt-20 md:pt-24 pb-10 lg:pb-12 flex flex-col h-full">
                    <div className="approach-step-cat flex flex-col">
                      <span
                        style={{
                          fontFamily: "'Inter Tight', sans-serif",
                          lineHeight: 1.38,
                          letterSpacing: "-0.015em",
                        }}
                        className={`text-[13.5px] sm:text-[14.5px] font-medium ${primaryTextClass}`}
                      >
                        {step.title}
                      </span>
                    </div>

                    <h3
                      style={{
                        fontFamily: "'Inter Tight', sans-serif",
                        lineHeight: 1.12,
                        letterSpacing: "-0.032em",
                      }}
                      className={`mt-3.5 sm:mt-4 max-w-[560px] text-[26px] sm:text-[32px] md:text-[34px] xl:text-[36px] font-normal ${primaryTextClass}`}
                    >
                      <KineticChars text={step.headline || ""} charClassName="approach-step-char" />
                    </h3>

                    <div
                      style={{ aspectRatio: "4 / 3" }}
                      className={`approach-step-visual mt-auto w-full max-w-[380px] lg:max-w-[440px] aspect-[4/3] overflow-hidden ${visualBgClass} border ${borderHairlineClass} will-change-transform`}
                    >
                      <ResponsiveImage
                        src={imgSrc}
                        sizes="(max-width: 1024px) 380px, 440px"
                        alt={`${step.title} — ${step.category}`}
                        fit="cover"
                        loading="lazy"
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
                        className="w-full h-full"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
        {/* In-flow sticky runway: preserves 55vh dwell on the 4th card plus 100vh overlap behind #contact */}
        <div
          aria-hidden="true"
          style={{ height: "calc(55vh + max(100vh, 680px))" }}
          className="hidden md:block w-full pointer-events-none"
        />
      </div>

      {/* Mobile Text Intro + Steps */}
      <div
        ref={mobileWrapRef}
        data-nav-theme={navTheme}
        style={{ backgroundColor: bgColor }}
        className={`md:hidden relative z-10 w-full overflow-hidden ${primaryTextClass} transition-colors duration-300`}
      >
        <div
          style={{ backgroundColor: bgColor }}
          className={`min-h-[76svh] px-5 sm:px-8 pt-24 pb-8 flex flex-col justify-between ${primaryTextClass} transition-colors duration-300`}
        >
          <div className="my-auto py-8 flex flex-col w-full">
            <span
              style={{ letterSpacing: "0.16em" }}
              className={`mb-5 text-[11px] font-medium uppercase ${eyebrowTextClass}`}
            >
              {sectionLabel || "My Approach"}
            </span>
            <h2
              style={{
                lineHeight: 1.02,
                letterSpacing: "-0.038em",
                fontSize: "clamp(1.85rem, 8.2vw, 2.8rem)",
              }}
              className={`font-light uppercase ${primaryTextClass}`}
            >
              <KineticText
                as="span"
                text={headlineLine1}
                charStagger={0.014}
                duration={0.72}
                scrollStart="top 86%"
                className="block"
              />
              {headlineLine2 && (
                <KineticText
                  as="span"
                  text={headlineLine2}
                  delay={0.12}
                  charStagger={0.014}
                  duration={0.72}
                  scrollStart="top 86%"
                  className={`block ${secondaryHeadlineClass}`}
                />
              )}
            </h2>
            <p className={`mt-8 ml-auto max-w-[265px] text-[13px] ${bodyTextClass} leading-relaxed`}>
              {description}
            </p>
          </div>

          <div className={`pt-4 border-t ${dividerBorderClass} flex items-center justify-end`}>
            <button
              type="button"
              onClick={() => {
                const firstStep = mobileWrapRef.current?.querySelector<HTMLElement>(".approach-mobile-step");
                if (firstStep) scrollToTarget(firstStep);
              }}
              style={{ fontFamily: "'Inter Tight', sans-serif", letterSpacing: "-0.01em" }}
              className={`group inline-flex items-center gap-2 text-[12.5px] font-normal transition-colors duration-300 cursor-pointer whitespace-nowrap focus:outline-none focus-visible:ring-1 focus-visible:ring-current ${cueTextClass}`}
            >
              <span>Scroll through process</span>
              <ArrowDown className="w-3.5 h-3.5 stroke-[1.6] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0.5 shrink-0" />
            </button>
          </div>
        </div>

        <div className={`relative z-10 px-5 sm:px-8 border-t ${borderHairlineClass}`}>
          {bgImage && (
            <div aria-hidden="true" className="absolute inset-0 z-0 pointer-events-none">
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

          <div className="relative z-10 flex flex-col">
          {steps.map((step, idx) => {
            const fallbackImg = getFallbackImage(step.title);
            const imgSrc = APPROACH_STEP_IMAGES[idx % APPROACH_STEP_IMAGES.length];

            return (
              <article
                key={step.id || step.number || idx}
                className="approach-mobile-step px-5 sm:px-8 py-10 flex flex-col gap-6"
              >
                <div className="approach-mobile-reveal flex items-start justify-between gap-4 pb-2">
                  <span className={`text-[40px] font-semibold tracking-[-0.025em] leading-[1.05] ${primaryTextClass} tabular-nums`}>
                    {step.number}
                  </span>
                  <div className="text-right pt-1">
                    <span
                      style={{ lineHeight: 1.38, letterSpacing: "-0.015em" }}
                      className={`block text-[13.5px] font-medium ${primaryTextClass}`}
                    >
                      {step.title}
                    </span>
                  </div>
                </div>

                <KineticText
                  as="h3"
                  text={step.headline || ""}
                  charStagger={0.015}
                  duration={SITE_MOTION.textRevealDuration}
                  scrollStart="top 86%"
                  className={`text-[26px] font-normal tracking-[-0.032em] leading-[1.12] ${primaryTextClass}`}
                />

                <div
                  style={{ aspectRatio: "4 / 3" }}
                  className={`approach-mobile-reveal w-full aspect-[4/3] overflow-hidden ${visualBgClass} border ${borderHairlineClass}`}
                >
                  <ResponsiveImage
                    src={imgSrc}
                    alt={`${step.title} — ${step.category}`}
                    fit="cover"
                    loading="lazy"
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
                    className="w-full h-full"
                  />
                </div>
              </article>
            );
          })}
          </div>
        </div>
      </div>
    </section>
  );
}
