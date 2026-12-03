import { ArrowDown, ArrowRight, ArrowUpRight, Moon, Sun, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { EditorialButton, KineticText, RollingLabel, RollingText, SpringReveal, WordmarkReveal } from "@/components/MotionPrimitives";
import { DEFAULT_HERO } from "@/data/defaults";
import { navigateTo } from "@/lib/router";
import { scrollToTarget } from "@/lib/smoothScroll";
import { setThemeInverted, SITE_MOTION, useThemeInverted } from "@/lib/theme";
import type { HeroContent } from "@/types/portfolio";

const HERO_EASE = SITE_MOTION.easeTuple;
const CURTAIN_EASE = SITE_MOTION.easeInOutTuple;
const MENU_EXIT_EASE = SITE_MOTION.easeTuple;
const DRIBBBLE_PROFILE_URL = "https://dribbble.com/salmandesign64";

const MARQUEE_ITEMS = [
  "Graphic Design",
  "Brand Identity",
  "Editorial Typography",
  "Visual Systems",
];
const LEGACY_HEADLINE_TOKEN = "strategic design for";
const LEGACY_SUBHEADLINE_TOKEN = "modern companies.";

interface HeroProps {
  content?: HeroContent;
  wordmark?: string;
  isPreloaderComplete?: boolean;
}

export function Hero({
  content,
  wordmark = "SOLOMON",
  isPreloaderComplete = true,
}: HeroProps) {
  const heroData = content || DEFAULT_HERO;
  const heroNavLinks = [
    { id: "portfolio", label: "Portfolio", target: "/projects" },
    { id: "about", label: "About", target: "#about" },
    { id: "services", label: "Services", target: "#capabilities" },
    { id: "approach", label: "Approach", target: "#approach" },
    { id: "dribbble", label: "Dribbble", target: heroData.dribbbleUrl || DRIBBBLE_PROFILE_URL, external: true },
  ];
  const reducedMotion = useReducedMotion();

  const [revealed, setRevealed] = useState(isPreloaderComplete);
  const [ctaHovered, setCtaHovered] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [hoveredMenuId, setHoveredMenuId] = useState<string | null>(null);
  const inverted = useThemeInverted();
  const isDark = !inverted;
  const [wordmarkFontSize, setWordmarkFontSize] = useState<number | null>(null);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const wordmarkRef = useRef<HTMLSpanElement | null>(null);

  const displayWordmark = (wordmark || "SOLOMON").trim().toUpperCase() || "SOLOMON";

  const fitWordmark = useCallback(() => {
    const container = containerRef.current;
    const textEl = wordmarkRef.current;
    if (!container || !textEl) return;
    const containerW = container.clientWidth;
    if (containerW <= 0) return;
    const currentFs = parseFloat(window.getComputedStyle(textEl).fontSize) || 160;
    const textW = textEl.offsetWidth || textEl.getBoundingClientRect().width;
    if (textW <= 0) return;
    const targetFs = Math.floor(currentFs * (containerW / textW) * 0.996 * 100) / 100;
    if (targetFs > 24) {
      setWordmarkFontSize((prev) => (prev && Math.abs(targetFs - prev) <= 0.5 ? prev : targetFs));
    }
  }, []);

  useEffect(() => {
    fitWordmark();
    let mounted = true;
    if (typeof document !== "undefined" && document.fonts) {
      document.fonts.ready.then(() => {
        if (mounted) fitWordmark();
      });
    }
    const container = containerRef.current;
    let observer: ResizeObserver | null = null;
    if (container && typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(() => fitWordmark());
      observer.observe(container);
    }
    window.addEventListener("resize", fitWordmark, { passive: true });
    return () => {
      mounted = false;
      observer?.disconnect();
      window.removeEventListener("resize", fitWordmark);
    };
  }, [displayWordmark, fitWordmark]);

  const headlineLines = (() => {
    const raw = (heroData.headline || "").trim();
    if (!raw || raw.toLowerCase().includes(LEGACY_HEADLINE_TOKEN)) {
      return ["Senior visual designer", "shaping brands & products."];
    }
    if (raw.includes("\n")) {
      return raw
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean);
    }
    return [raw];
  })();

  const rawSub = (heroData.subheadline || "").trim();
  const subheadline =
    !rawSub || rawSub.toLowerCase().endsWith(LEGACY_SUBHEADLINE_TOKEN)
      ? "Brand identity, websites, and product systems—led clearly from first concept to launch."
      : rawSub;

  const ctaText = (heroData.ctaText || "View Work").trim() || "View Work";
  const ctaUrl =
    !heroData.ctaUrl || heroData.ctaUrl === "#projects" || heroData.ctaUrl === "#work"
      ? "/projects"
      : heroData.ctaUrl;

  useEffect(() => {
    if (isPreloaderComplete) {
      setRevealed(true);
      return;
    }
    setRevealed(false);
    const onRevealing = () => setRevealed(true);
    window.addEventListener("curtain-intro-revealing", onRevealing);
    return () => window.removeEventListener("curtain-intro-revealing", onRevealing);
  }, [isPreloaderComplete]);

  useEffect(() => {
    if (!menuOpen) {
      setHoveredMenuId(null);
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  const toggleMenu = () => {
    setMenuOpen((prev) => !prev);
  };

  const handleMenuNavigate = (target: string, external?: boolean) => {
    setMenuOpen(false);
    if (external || target.startsWith("http")) {
      window.open(target, "_blank", "noopener,noreferrer");
      return;
    }
    if (target === "inquiry") {
      window.dispatchEvent(new CustomEvent("open-contact-modal"));
      return;
    }
    if (target.startsWith("/")) {
      navigateTo(target);
      return;
    }
    scrollToTarget(target);
  };

  const handleCtaClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (ctaUrl.startsWith("/")) {
      e.preventDefault();
      navigateTo(ctaUrl);
      return;
    }
    if (ctaUrl.startsWith("#")) {
      e.preventDefault();
      scrollToTarget(ctaUrl === "#projects" ? "#work" : ctaUrl);
    }
  };

  const bgColor = isDark ? "#000000" : "#FFFFFF";
  const borderTone = isDark ? "border-white/[0.14]" : "border-black/[0.08]";
  const textPrimary = isDark ? "text-[#FFFFFF]" : "text-[#000000]";
  const textMuted = isDark ? "text-white/65" : "text-[#555555]";
  const textMarquee = isDark ? "text-white/75" : "text-[#4A4A4A]";
  const dotTone = isDark ? "text-white/30" : "text-[#CCCCCC]";
  const burgerBarTone = isDark ? "bg-[#FFFFFF]" : "bg-[#000000]";

  // Contrasting surface polarity for Hero inline menu: white on black bg, black on white bg
  const menuBg = isDark ? "bg-[#FFFFFF]" : "bg-[#000000]";
  const menuPrimary = isDark ? "text-[#0A0A0A]" : "text-[#FFFFFF]";
  const menuBorderTone = isDark ? "border-black/[0.10]" : "border-white/[0.14]";
  const menuDataTheme = isDark ? "light" : "dark";

  return (
    <section
      id="hero"
      data-nav-theme={isDark ? "dark" : "light"}
      style={{
        backgroundColor: bgColor,
        transition: "background-color 0.35s cubic-bezier(0.16, 1, 0.3, 1)",
      }}
      className={`sticky top-0 z-0 w-full min-h-[100svh] lg:h-[100svh] flex flex-col justify-between overflow-hidden select-none ${textPrimary}`}
    >
      <div className="relative z-10 w-full max-w-[1440px] mx-auto px-5 sm:px-8 md:px-12 lg:px-16 flex-1 flex flex-col pt-[88px] sm:pt-[96px] md:pt-7 lg:pt-8">
        {/* Giant Wordmark */}
        <div ref={containerRef} className="w-full pb-4 sm:pb-5 lg:pb-6 overflow-x-clip overflow-y-visible">
          <h1 className="w-full flex justify-center">
            <span
              ref={wordmarkRef}
              style={{
                fontFamily: "'Inter Tight', -apple-system, BlinkMacSystemFont, sans-serif",
                letterSpacing: "-0.055em",
                lineHeight: 0.82,
                fontSize: wordmarkFontSize ? `${wordmarkFontSize}px` : "clamp(3.8rem, 19.2vw, 17.5rem)",
              }}
              className={`inline-block font-black uppercase whitespace-nowrap transition-colors duration-300 ${textPrimary}`}
            >
              <WordmarkReveal
                text={displayWordmark}
                mode="controlled"
                play={Boolean(reducedMotion || revealed)}
                delay={0.04}
                charStagger={0.095}
                duration={0.72}
                className="inline-block"
              />
            </span>
          </h1>
        </div>

        {/* Architectural Grid Frame */}
        <motion.div
          initial={reducedMotion ? { opacity: 1 } : { opacity: 0 }}
          animate={reducedMotion || revealed ? { opacity: 1 } : { opacity: 0 }}
          transition={{
            duration: reducedMotion ? 0 : 0.52,
            delay: reducedMotion ? 0 : 0.36,
            ease: HERO_EASE,
          }}
          className={`w-full flex-1 border-t border-x ${borderTone} flex flex-col transition-colors duration-300`}
        >
          {/* Top Row: Menu Trigger + Marquee */}
          <div className={`flex lg:grid lg:grid-cols-12 border-b ${borderTone} min-h-[58px] sm:min-h-[66px] transition-colors duration-300`}>
            <div className={`shrink-0 lg:col-span-5 border-r ${borderTone} flex items-stretch lg:items-center lg:px-10 transition-colors duration-300`}>
              <button
                type="button"
                id="hero-menu-trigger"
                aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
                aria-expanded={menuOpen}
                aria-controls="hero-inline-menu"
                onMouseDown={(e) => e.preventDefault()}
                onClick={toggleMenu}
                className={`group px-5 sm:px-8 lg:px-0 lg:w-11 lg:h-11 min-h-[44px] flex items-center justify-center lg:justify-start cursor-pointer ${textPrimary}`}
              >
                <AnimatePresence mode="wait" initial={false}>
                  {menuOpen ? (
                    <motion.span
                      key="hero-menu-close"
                      initial={reducedMotion ? { opacity: 1 } : { opacity: 0, rotate: -45, scale: 0.85 }}
                      animate={{ opacity: 1, rotate: 0, scale: 1 }}
                      exit={reducedMotion ? { opacity: 0 } : { opacity: 0, rotate: 45, scale: 0.85 }}
                      transition={{ duration: 0.2, ease: HERO_EASE }}
                      className="flex items-center justify-center"
                    >
                      <X className="w-[18px] h-[18px] stroke-[1.75]" />
                    </motion.span>
                  ) : (
                    <motion.span
                      key="hero-menu-burger"
                      initial={reducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.9 }}
                      transition={{ duration: 0.2, ease: HERO_EASE }}
                      className="flex flex-col items-center lg:items-start justify-center gap-[5px]"
                    >
                      <span
                        className={`w-[20px] h-[1.5px] ${burgerBarTone} transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5`}
                      />
                      <span
                        className={`w-[20px] h-[1.5px] ${burgerBarTone} transition-colors duration-300`}
                      />
                      <span
                        className={`w-[20px] h-[1.5px] ${burgerBarTone} transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5`}
                      />
                    </motion.span>
                  )}
                </AnimatePresence>
              </button>
            </div>

            <div
              style={{
                maskImage:
                  "linear-gradient(to right, transparent 0%, black 5%, black 95%, transparent 100%)",
                WebkitMaskImage:
                  "linear-gradient(to right, transparent 0%, black 5%, black 95%, transparent 100%)",
              }}
              className="flex-1 min-w-0 lg:col-span-7 flex items-center overflow-hidden"
            >
              <div
                className={`flex w-max items-center whitespace-nowrap text-[11.5px] sm:text-[13px] font-normal transition-colors duration-300 ${textMarquee} animate-hero-marquee hover:[animation-play-state:paused]`}
              >
                {[0, 1].map((dupIdx) => (
                  <div
                    key={dupIdx}
                    aria-hidden={dupIdx === 1}
                    className="flex shrink-0 items-center gap-6 sm:gap-8 pr-6 sm:pr-8"
                  >
                    {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
                      <React.Fragment key={`${dupIdx}-${idx}-${item}`}>
                        <span
                          style={{
                            fontFamily: "'Inter Tight', sans-serif",
                            letterSpacing: "-0.01em",
                          }}
                        >
                          {item}
                        </span>
                        <span
                          aria-hidden="true"
                          className={`${dotTone} select-none transition-colors duration-300`}
                        >
                          ·
                        </span>
                      </React.Fragment>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Center Row: Hero Grid + Contrasting Curtain Navigation Overlay */}
          <div className="flex-1 relative overflow-hidden flex flex-col">
            <motion.div
              animate={
                reducedMotion
                  ? { opacity: menuOpen ? 0 : 1 }
                  : { opacity: menuOpen ? 0.14 : 1, y: menuOpen ? -12 : 0 }
              }
              transition={{ duration: reducedMotion ? 0 : 0.45, ease: HERO_EASE }}
              className="flex-1 grid grid-cols-1 lg:grid-cols-12 will-change-transform"
            >
              <div
                className={`lg:col-span-5 lg:border-r border-b lg:border-b-0 ${borderTone} px-5 sm:px-8 lg:px-10 py-7 sm:py-9 lg:py-10 flex items-center transition-colors duration-300`}
              >
                <SpringReveal
                  as="p"
                  mode="controlled"
                  play={Boolean(reducedMotion || revealed)}
                  delay={0.44}
                  y={16}
                  style={{
                    fontFamily: "'Inter Tight', sans-serif",
                    lineHeight: 1.38,
                    letterSpacing: "-0.015em",
                  }}
                  className={`text-[13.5px] sm:text-[14.5px] font-medium transition-colors duration-300 ${textPrimary}`}
                >
                  Brand Identity &amp;
                  <br />
                  Product Design
                </SpringReveal>
              </div>

              <div className="lg:col-span-7 px-5 sm:px-8 lg:px-10 py-8 sm:py-10 lg:py-12 flex flex-col justify-center">
                <KineticText
                  as="h2"
                  text={headlineLines.join("\n")}
                  mode="controlled"
                  play={Boolean(reducedMotion || revealed)}
                  straight
                  lineClassName="overflow-hidden pb-0.5"
                  delay={0.4}
                  charStagger={0.012}
                  lineStagger={0.08}
                  duration={0.66}
                  style={{
                    fontFamily: "'Inter Tight', sans-serif",
                    lineHeight: 1.12,
                    letterSpacing: "-0.032em",
                  }}
                  className={`text-[26px] sm:text-[32px] md:text-[34px] xl:text-[36px] font-normal transition-colors duration-300 ${textPrimary}`}
                />

                <SpringReveal
                  as="p"
                  mode="controlled"
                  play={Boolean(reducedMotion || revealed)}
                  delay={0.56}
                  y={16}
                  style={{
                    fontFamily: "'Inter Tight', sans-serif",
                    lineHeight: 1.45,
                    letterSpacing: "-0.01em",
                  }}
                  className={`mt-3.5 sm:mt-4 max-w-[420px] text-[13.5px] sm:text-[14.5px] font-normal transition-colors duration-300 ${textMuted}`}
                >
                  {subheadline}
                </SpringReveal>
              </div>
            </motion.div>

            <AnimatePresence initial={false}>
              {menuOpen && (
                <motion.nav
                  key="hero-inline-menu"
                  id="hero-inline-menu"
                  data-nav-theme={menuDataTheme}
                  aria-label="Hero navigation"
                  initial={
                    reducedMotion
                      ? { opacity: 0 }
                      : { clipPath: "inset(0% 0% 100% 0%)" }
                  }
                  animate={
                    reducedMotion
                      ? { opacity: 1 }
                      : { clipPath: "inset(0% 0% 0% 0%)" }
                  }
                  exit={
                    reducedMotion
                      ? { opacity: 0 }
                      : {
                          clipPath: "inset(0% 0% 100% 0%)",
                          transition: { duration: 0.34, delay: 0.08, ease: CURTAIN_EASE },
                        }
                  }
                  transition={{ duration: reducedMotion ? 0.15 : 0.4, ease: CURTAIN_EASE }}
                  className={`absolute inset-0 z-20 overflow-y-auto lg:overflow-hidden grid grid-cols-1 lg:grid-cols-12 ${menuBg} ${menuPrimary} transition-colors duration-300`}
                >
                  <div
                    className={`lg:col-span-5 lg:border-r border-b lg:border-b-0 ${menuBorderTone} px-5 sm:px-8 lg:px-10 py-6 sm:py-8 lg:py-10 flex flex-col justify-between gap-6`}
                  >
                    <motion.span
                      id="hero-menu-role"
                      initial={reducedMotion ? { opacity: 1 } : { y: 8, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      exit={
                        reducedMotion
                          ? { opacity: 0 }
                          : { y: 6, opacity: 0, transition: { duration: 0.16, ease: MENU_EXIT_EASE } }
                      }
                      transition={{ duration: 0.32, delay: 0.1, ease: HERO_EASE }}
                      className={`text-[13px] sm:text-[14px] font-medium tracking-[-0.01em] ${menuPrimary}`}
                    >
                      Creative Designer
                    </motion.span>

                    <motion.div
                      initial={reducedMotion ? { opacity: 1 } : { y: 10, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      exit={
                        reducedMotion
                          ? { opacity: 0 }
                          : { y: 8, opacity: 0, transition: { duration: 0.16, ease: MENU_EXIT_EASE } }
                      }
                      transition={{ duration: 0.32, delay: 0.14, ease: HERO_EASE }}
                      className="flex items-center"
                    >
                      <EditorialButton
                        id="menu-view-work-button"
                        variant={isDark ? "light" : "dark"}
                        onClick={() => handleMenuNavigate("/projects")}
                      >
                        View Work
                      </EditorialButton>
                    </motion.div>
                  </div>

                  <div className="lg:col-span-7 px-5 sm:px-8 lg:px-10 py-5 sm:py-7 lg:py-10 flex items-center">
                    <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-2 sm:gap-y-3.5">
                      {heroNavLinks.map((item, idx) => {
                        const isHovered = hoveredMenuId === item.id;
                        const dimmed = hoveredMenuId !== null && !isHovered;
                        return (
                          <div key={item.id} className="overflow-hidden">
                            <motion.button
                              type="button"
                              initial={reducedMotion ? { y: "0%", opacity: 1 } : { y: "110%", opacity: 0 }}
                              animate={{ y: "0%", opacity: dimmed ? 0.36 : 1 }}
                              exit={
                                reducedMotion
                                  ? { opacity: 0 }
                                  : {
                                      y: "110%",
                                      opacity: 0,
                                      transition: {
                                        duration: 0.2,
                                        delay: (heroNavLinks.length - 1 - idx) * 0.015,
                                        ease: MENU_EXIT_EASE,
                                      },
                                    }
                              }
                              transition={{
                                y: {
                                  duration: reducedMotion ? 0 : 0.4,
                                  delay: reducedMotion ? 0 : 0.1 + idx * 0.03,
                                  ease: HERO_EASE,
                                },
                                opacity: { duration: 0.2, ease: HERO_EASE },
                              }}
                              onMouseEnter={() => setHoveredMenuId(item.id)}
                              onMouseLeave={() => setHoveredMenuId(null)}
                              onClick={() => handleMenuNavigate(item.target, item.external)}
                              className={`group w-full flex items-center justify-between gap-4 py-1 text-left cursor-pointer ${menuPrimary}`}
                            >
                              <span
                                style={{
                                  fontFamily: "'Inter Tight', sans-serif",
                                  letterSpacing: "-0.032em",
                                }}
                                className="text-[26px] sm:text-[30px] lg:text-[34px] font-normal leading-[1.12]"
                              >
                                <RollingLabel label={item.label} isHovered={isHovered} />
                              </span>
                              {item.external ? (
                                <ArrowUpRight className="w-4 h-4 stroke-[1.6] opacity-55 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] shrink-0" />
                              ) : (
                                <ArrowRight className="w-4 h-4 stroke-[1.6] opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] shrink-0" />
                              )}
                            </motion.button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </motion.nav>
              )}
            </AnimatePresence>
          </div>

          {/* Bottom Row: Theme Toggle + View Work & Scroll */}
          <div className={`grid grid-cols-1 lg:grid-cols-12 border-t ${borderTone} min-h-[76px] sm:min-h-[92px] transition-colors duration-300`}>
            <div
              className={`order-2 lg:order-1 lg:col-span-5 lg:border-r border-t lg:border-t-0 ${borderTone} px-5 sm:px-8 lg:px-10 py-4 lg:py-5 flex items-center transition-colors duration-300`}
            >
              <button
                type="button"
                id="hero-theme-toggle-button"
                aria-label={
                  isDark
                    ? "Switch hero to pure white day theme"
                    : "Switch hero to pure black night theme"
                }
                aria-pressed={!isDark}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => setThemeInverted(!inverted)}
                className={`group w-11 h-11 flex items-center justify-start cursor-pointer transition-colors duration-300 ${
                  isDark ? "text-white/80 hover:text-[#FFFFFF]" : "text-black/75 hover:text-[#000000]"
                }`}
              >
                <AnimatePresence mode="wait" initial={false}>
                  {isDark ? (
                    <motion.span
                      key="icon-day"
                      initial={reducedMotion ? { opacity: 1 } : { opacity: 0, rotate: -45, scale: 0.8 }}
                      animate={{ opacity: 1, rotate: 0, scale: 1 }}
                      exit={reducedMotion ? { opacity: 0 } : { opacity: 0, rotate: 45, scale: 0.8 }}
                      transition={{ duration: 0.2, ease: HERO_EASE }}
                      className="flex items-center justify-center"
                    >
                      <Sun className="w-[17px] h-[17px] stroke-[1.75]" />
                    </motion.span>
                  ) : (
                    <motion.span
                      key="icon-night"
                      initial={reducedMotion ? { opacity: 1 } : { opacity: 0, rotate: 45, scale: 0.8 }}
                      animate={{ opacity: 1, rotate: 0, scale: 1 }}
                      exit={reducedMotion ? { opacity: 0 } : { opacity: 0, rotate: -45, scale: 0.8 }}
                      transition={{ duration: 0.2, ease: HERO_EASE }}
                      className="flex items-center justify-center"
                    >
                      <Moon className="w-[17px] h-[17px] stroke-[1.75]" />
                    </motion.span>
                  )}
                </AnimatePresence>
              </button>
            </div>

            <div className="order-1 lg:order-2 lg:col-span-7 px-5 sm:px-8 lg:px-10 py-5 flex items-center justify-between gap-4">
              <SpringReveal
                mode="controlled"
                play={Boolean(reducedMotion || revealed)}
                delay={0.64}
                y={14}
              >
                <a
                  id="hero-view-work-button"
                  href={ctaUrl}
                  onClick={handleCtaClick}
                  onMouseEnter={() => setCtaHovered(true)}
                  onMouseLeave={() => setCtaHovered(false)}
                  className={`group inline-flex items-center justify-center gap-3 h-[46px] sm:h-[48px] px-7 sm:px-8 rounded-none text-[13.5px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-[transform,background-color,color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] ${
                    isDark ? "bg-[#FFFFFF] text-[#000000]" : "bg-[#000000] text-[#FFFFFF]"
                  }`}
                >
                  <span style={{ fontFamily: "'Inter Tight', sans-serif", letterSpacing: "-0.01em" }}>
                    <RollingText isHovered={ctaHovered}>{ctaText}</RollingText>
                  </span>
                  <ArrowRight
                    className={`w-4 h-4 stroke-[1.8] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5 shrink-0 ${
                      isDark ? "text-[#000000]" : "text-[#FFFFFF]"
                    }`}
                  />
                </a>
              </SpringReveal>

              <SpringReveal
                mode="controlled"
                play={Boolean(reducedMotion || revealed)}
                delay={0.7}
                y={10}
              >
                <button
                  type="button"
                  id="hero-scroll-discover-button"
                  onClick={() => scrollToTarget("#about")}
                  style={{ fontFamily: "'Inter Tight', sans-serif", letterSpacing: "-0.01em" }}
                  className={`group inline-flex items-center gap-2 text-[12.5px] font-normal transition-colors duration-300 cursor-pointer whitespace-nowrap focus:outline-none focus-visible:ring-1 focus-visible:ring-current ${
                    isDark ? "text-white/75 hover:text-[#FFFFFF]" : "text-[#333333] hover:text-[#000000]"
                  }`}
                >
                  <span>Scroll to discover</span>
                  <ArrowDown className="w-3.5 h-3.5 stroke-[1.6] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0.5 shrink-0" />
                </button>
              </SpringReveal>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
