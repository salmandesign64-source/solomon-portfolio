import { ArrowRight, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { RollingLabel } from "@/components/MotionPrimitives";
import { navigateTo } from "@/lib/router";
import { scrollToTarget, scrollToTop } from "@/lib/smoothScroll";
import type { SiteSettings } from "@/types/portfolio";

const EASE_OUT_EXPO = [0.22, 1, 0.36, 1] as const;

interface HeaderProps {
  isPreloaderComplete?: boolean;
  photoUrl?: string;
  settings?: SiteSettings;
}

export function Header({ isPreloaderComplete = true, photoUrl, settings }: HeaderProps) {
  const initialAvatar = (
    settings?.headerAvatarUrl !== undefined ? settings.headerAvatarUrl : photoUrl || ""
  ).trim();
  const [avatarUrl, setAvatarUrl] = useState(initialAvatar);
  const [menuImgFailed, setMenuImgFailed] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const dockWrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setAvatarUrl(
      (settings?.headerAvatarUrl !== undefined ? settings.headerAvatarUrl : photoUrl || "").trim(),
    );
  }, [photoUrl, settings?.headerAvatarUrl]);

  useEffect(() => {
    setMenuImgFailed(false);
  }, [settings?.menuImageUrl]);

  const [hoveredNav, setHoveredNav] = useState<string | null>(null);
  const [hoveredSecondary, setHoveredSecondary] = useState<string | null>(null);
  const [ctaHovered, setCtaHovered] = useState(false);
  const [sectionLabel, setSectionLabel] = useState("HOME");
  const [isNearTopOnHome, setIsNearTopOnHome] = useState(() =>
    typeof window !== "undefined"
      ? (window.location.pathname === "/" || window.location.pathname === "") &&
        window.scrollY < 260
      : false,
  );
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth < 640 : false,
  );
  const [headerVisible, setHeaderVisible] = useState(
    () =>
      (typeof window !== "undefined" &&
        !(window.location.pathname === "/" || window.location.pathname === "")) ||
      isPreloaderComplete,
  );

  useEffect(() => {
    if (isPreloaderComplete) setHeaderVisible(true);
  }, [isPreloaderComplete]);

  useEffect(() => {
    const show = () => setHeaderVisible(true);
    const hide = () => setHeaderVisible(false);
    window.addEventListener("curtain-intro-show-header", show);
    window.addEventListener("curtain-intro-hide-header", hide);
    return () => {
      window.removeEventListener("curtain-intro-show-header", show);
      window.removeEventListener("curtain-intro-hide-header", hide);
    };
  }, []);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      if (typeof window === "undefined") return;
      setIsMobile(window.innerWidth < 640);
      const path = window.location.pathname;
      if (!(path === "/" || path === "")) {
        setIsNearTopOnHome(false);
        setSectionLabel(
          path.startsWith("/projects")
            ? "ARCHIVE"
            : (settings?.designerName || "SOLOMON").toUpperCase(),
        );
        return;
      }

      const scrollY = window.scrollY;
      const heroEl = document.getElementById("hero");
      const heroHeight = heroEl ? heroEl.offsetHeight : window.innerHeight;
      setIsNearTopOnHome(scrollY < Math.min(heroHeight * 0.42, 340));

      const vh = window.innerHeight || 800;
      const footerEl = document.getElementById("footer") || document.querySelector("footer");
      if (footerEl && footerEl.getBoundingClientRect().top <= vh * 0.35) {
        setSectionLabel("FOOTER");
        return;
      }
      const contactEl = document.getElementById("contact");
      if (contactEl) {
        const rect = contactEl.getBoundingClientRect();
        if (rect.top <= vh * 0.35 && rect.bottom >= 40) {
          setSectionLabel("CONTACT");
          return;
        }
      }
      const approachEl = document.getElementById("approach");
      if (approachEl) {
        const rect = approachEl.getBoundingClientRect();
        if (rect.top <= vh * 0.35 && rect.bottom >= 40) {
          setSectionLabel("MY APPROACH");
          return;
        }
      }
      const workEl = document.getElementById("work");
      if (workEl) {
        const rect = workEl.getBoundingClientRect();
        if (rect.top <= vh * 0.35 && rect.bottom >= 40) {
          setSectionLabel("PORTFOLIO");
          return;
        }
      }
      const capEl = document.getElementById("capabilities");
      if (capEl) {
        const rect = capEl.getBoundingClientRect();
        if (rect.top <= vh * 0.35 && rect.bottom >= 40) {
          setSectionLabel("WHAT I DO");
          return;
        }
      }
      const aboutEl = document.getElementById("about");
      if (aboutEl) {
        const rect = aboutEl.getBoundingClientRect();
        if (rect.top <= vh * 0.45 && rect.bottom >= 40) {
          setSectionLabel("ABOUT ME");
          return;
        }
      }
      setSectionLabel("HOME");
    };

    const scheduleUpdate = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });
    window.addEventListener("popstate", scheduleUpdate, { passive: true });
    window.addEventListener("app-route-change", scheduleUpdate, { passive: true });
    window.addEventListener("capabilities-nav-theme-change", scheduleUpdate, { passive: true });

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      window.removeEventListener("popstate", scheduleUpdate);
      window.removeEventListener("app-route-change", scheduleUpdate);
      window.removeEventListener("capabilities-nav-theme-change", scheduleUpdate);
    };
  }, [settings?.designerName]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    const onOpenMenu = () => setIsOpen(true);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("open-header-menu", onOpenMenu);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("open-header-menu", onOpenMenu);
    };
  }, []);

  useEffect(() => {
    if (!isOpen) {
      setHoveredNav(null);
      setHoveredSecondary(null);
      setCtaHovered(false);
      return;
    }
    const onPointerDown = (e: PointerEvent) => {
      if (dockWrapRef.current && !dockWrapRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    window.addEventListener("pointerdown", onPointerDown);
    return () => window.removeEventListener("pointerdown", onPointerDown);
  }, [isOpen]);

  useEffect(() => {
    if (isNearTopOnHome && isOpen) {
      setIsOpen(false);
    }
  }, [isNearTopOnHome, isOpen]);

  const handleAction = (id: string) => {
    setIsOpen(false);
    const isHome = window.location.pathname === "/" || window.location.pathname === "";

    if (id === "archive") {
      setTimeout(() => navigateTo("/projects"), 180);
      return;
    }
    if (id === "inquiry") {
      setTimeout(() => window.dispatchEvent(new CustomEvent("open-contact-modal")), 220);
      return;
    }
    if (id === "replay-intro") {
      if (isHome) {
        setTimeout(() => window.dispatchEvent(new CustomEvent("replay-curtain-intro")), 180);
      } else {
        navigateTo("/");
        setTimeout(() => window.dispatchEvent(new CustomEvent("replay-curtain-intro")), 480);
      }
      return;
    }

    const hashTarget =
      (
        {
          about: "#about",
          capabilities: "#capabilities",
          projects: "#work",
          approach: "#approach",
          contact: "#contact",
        } as Record<string, string>
      )[id] || `#${id}`;

    if (isHome) {
      setTimeout(() => scrollToTarget(hashTarget), 200);
    } else {
      navigateTo(`/${hashTarget}`);
    }
  };

  const primaryLinks = [
    { id: "about", label: "About" },
    { id: "capabilities", label: "What I Do" },
    { id: "projects", label: "Projects" },
    { id: "approach", label: "Approach" },
    { id: "contact", label: "Contact" },
  ];

  const secondaryLinks = [
    { id: "archive", label: "Archive" },
    { id: "replay-intro", label: "Intro" },
  ];

  const shouldRenderDock = headerVisible && !isNearTopOnHome;

  return (
    <motion.header
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: shouldRenderDock ? 1 : 0, y: shouldRenderDock ? 0 : -12 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="fixed top-4 sm:top-5 left-0 right-0 z-50 flex justify-center pointer-events-none select-none px-4"
    >
      <div
        ref={dockWrapRef}
        className={`relative flex flex-col items-center ${
          shouldRenderDock ? "pointer-events-auto" : "pointer-events-none"
        }`}
      >
        <motion.div
          animate={{
            width: isMobile ? 312 : 356,
            height: 58,
            borderRadius: 29,
          }}
          transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
          className="group relative z-20 p-[1.5px] flex items-center justify-center shadow-[0_10px_28px_rgba(0,0,0,0.22)] rounded-[29px]"
        >
          <span
            aria-hidden="true"
            className="glow-pill-rim opacity-90 pointer-events-none absolute inset-0 rounded-[29px]"
          />
          <div className="relative z-10 w-full h-full rounded-[27.5px] bg-[#060606] text-white overflow-hidden flex items-center justify-between px-[7px]">
            <button
              type="button"
              aria-label="Scroll to top"
              onClick={() => {
                setIsOpen(false);
                if (window.location.pathname === "/" || window.location.pathname === "") {
                  scrollToTop();
                } else {
                  navigateTo("/");
                }
              }}
              className="group/avatar w-[42px] h-[42px] rounded-full bg-[#161616] border border-white/15 overflow-hidden flex items-center justify-center transition-transform duration-300 hover:scale-[1.04] cursor-pointer shrink-0 shadow-xs"
            >
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={settings?.designerName || "Solomon"}
                  onError={() => setAvatarUrl("")}
                  className="w-full h-full object-cover object-center select-none pointer-events-none transition-transform duration-300 group-hover/avatar:scale-105"
                />
              ) : (
                <span className="font-['Inter_Tight',sans-serif] text-[13px] font-semibold tracking-tight text-white uppercase select-none">
                  {(settings?.designerName || "S").trim().charAt(0) || "S"}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setIsOpen((prev) => !prev)}
              className="flex-1 min-w-0 flex items-center justify-center px-3 cursor-pointer"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={sectionLabel}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.22, ease: EASE_OUT_EXPO }}
                  className="font-['Inter_Tight',sans-serif] text-[12px] font-medium uppercase tracking-[0.18em] text-white/90 hover:text-white transition-colors duration-300 whitespace-nowrap text-center block"
                >
                  {sectionLabel}
                </motion.span>
              </AnimatePresence>
            </button>

            <button
              id="creative-burger-button"
              type="button"
              aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={isOpen}
              onClick={() => setIsOpen((prev) => !prev)}
              className="w-[42px] h-[42px] rounded-full flex items-center justify-center hover:bg-white/[0.08] transition-colors duration-300 cursor-pointer shrink-0"
            >
              <AnimatePresence mode="wait" initial={false}>
                {isOpen ? (
                  <motion.span
                    key="pill-close-icon"
                    initial={{ opacity: 0, rotate: -45, scale: 0.85 }}
                    animate={{ opacity: 1, rotate: 0, scale: 1 }}
                    exit={{ opacity: 0, rotate: 45, scale: 0.85 }}
                    transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
                    className="flex items-center justify-center text-white"
                  >
                    <X className="w-[17px] h-[17px] stroke-[2]" />
                  </motion.span>
                ) : (
                  <motion.span
                    key="pill-burger-icon"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.2, ease: EASE_OUT_EXPO }}
                    className="flex flex-col items-center justify-center gap-[6px]"
                  >
                    <span className="w-[18px] h-[1.5px] bg-white rounded-full" />
                    <span className="w-[18px] h-[1.5px] bg-white rounded-full" />
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
          </div>
        </motion.div>

        <AnimatePresence>
          {isOpen && (
            <motion.div
              data-lenis-prevent
              initial={{ opacity: 0, y: -10, scaleY: 0.94 }}
              animate={{ opacity: 1, y: 0, scaleY: 1 }}
              exit={{ opacity: 0, y: -8, scaleY: 0.94 }}
              transition={{ duration: 0.32, ease: EASE_OUT_EXPO }}
              style={{ transformOrigin: "top center" }}
              className="group/menu absolute top-[66px] left-1/2 -translate-x-1/2 w-[312px] sm:w-[356px] p-[1.5px] rounded-[22px] shadow-[0_24px_60px_rgba(0,0,0,0.34)]"
            >
                <span
                  aria-hidden="true"
                  className="glow-pill-rim opacity-90 pointer-events-none absolute inset-0 rounded-[22px]"
                />
                <div className="relative z-10 w-full max-h-[calc(100svh-5.75rem)] overflow-y-auto no-scrollbar bg-[#060606] text-white rounded-[20.5px] p-5 sm:p-6 flex flex-col gap-4 sm:gap-5 font-['Inter_Tight',sans-serif]">
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.25, delay: 0.06 }}
                    className="flex items-center justify-between gap-3"
                  >
                    <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-white/45">
                      {settings?.menuLabel || "Menu"}
                    </span>
                    {settings?.menuImageUrl && !menuImgFailed && (
                      <div className="w-12 h-9 rounded-lg overflow-hidden border border-white/15 bg-[#141414] shrink-0">
                        <img
                          src={settings.menuImageUrl}
                          alt={settings?.designerName || "Navigation menu"}
                          onError={() => setMenuImgFailed(true)}
                          className="w-full h-full object-cover object-center"
                        />
                      </div>
                    )}
                  </motion.div>

                  <nav aria-label="Primary navigation" className="flex flex-col gap-0.5">
                    {primaryLinks.map((item, idx) => {
                      const isActive = hoveredNav === item.id;
                      const opacity = hoveredNav !== null ? (isActive ? 1 : 0.3) : 1;
                      return (
                        <motion.button
                          key={item.id}
                          type="button"
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity, y: 0 }}
                          transition={{
                            y: { duration: 0.32, delay: 0.04 + idx * 0.035, ease: EASE_OUT_EXPO },
                            opacity: { duration: 0.22, ease: "easeOut" },
                          }}
                          onMouseEnter={() => setHoveredNav(item.id)}
                          onMouseLeave={() => setHoveredNav(null)}
                          onClick={() => handleAction(item.id)}
                          className="w-full text-left py-0.5 text-[27px] sm:text-[31px] font-normal tracking-[-0.03em] text-white cursor-pointer"
                        >
                          <RollingLabel label={item.label} isHovered={isActive} />
                        </motion.button>
                      );
                    })}
                  </nav>

                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.32, delay: 0.2, ease: EASE_OUT_EXPO }}
                    className="grid grid-cols-2 gap-4 pt-3.5 border-t border-white/[0.1] text-[12.5px] leading-relaxed"
                  >
                    <div className="flex flex-col items-start gap-1">
                      {secondaryLinks.map((item) => {
                        const isActive = hoveredSecondary === item.id;
                        const opacity = hoveredSecondary !== null ? (isActive ? 1 : 0.32) : 0.85;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onMouseEnter={() => setHoveredSecondary(item.id)}
                            onMouseLeave={() => setHoveredSecondary(null)}
                            onClick={() => handleAction(item.id)}
                            style={{ opacity }}
                            className="text-white transition-opacity duration-200 cursor-pointer text-left font-medium"
                          >
                            <RollingLabel label={item.label} isHovered={isActive} />
                          </button>
                        );
                      })}
                    </div>

                    <div className="flex flex-col items-start gap-1 text-white/55">
                      <span>{settings?.studioTagline || "Studio · 2026"}</span>
                      <button
                        type="button"
                        onClick={() => handleAction("inquiry")}
                        className="text-white/85 hover:text-white transition-colors cursor-pointer text-left truncate max-w-full"
                      >
                        {settings?.contactEmail || "salmandesign64@gmail.com"}
                      </button>
                    </div>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.34, delay: 0.24, ease: EASE_OUT_EXPO }}
                    className="w-full"
                  >
                    <button
                      type="button"
                      onMouseEnter={() => setCtaHovered(true)}
                      onMouseLeave={() => setCtaHovered(false)}
                      onClick={() => handleAction("inquiry")}
                      className="group w-full h-[46px] sm:h-[48px] px-7 sm:px-8 rounded-none bg-[#FFFFFF] text-[#000000] font-['Inter_Tight',sans-serif] text-[13.5px] font-medium tracking-[-0.01em] flex items-center justify-center gap-3 transition-[transform,background-color,color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] cursor-pointer"
                    >
                      <RollingLabel
                        label={settings?.headerCtaText || "Let's Work Together"}
                        isHovered={ctaHovered}
                      />
                      <ArrowRight className="w-4 h-4 stroke-[1.8] text-[#000000] group-hover:translate-x-0.5 transition-transform duration-300 shrink-0" />
                    </button>
                  </motion.div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
      </div>
    </motion.header>
  );
}
