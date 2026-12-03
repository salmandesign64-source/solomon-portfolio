import { ArrowLeft, ArrowUpRight, Moon, Sun } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Footer } from "@/components/Footer";
import {
  EditorialButton,
  KineticText,
  ResponsiveImage,
  SpringReveal,
} from "@/components/MotionPrimitives";
import { getSelectedWorkImage } from "@/lib/assets";
import {
  getProjectSlug,
  navigateTo,
  navigateWithImageTransition,
} from "@/lib/router";
import { SITE_MOTION, setThemeInverted, useThemeInverted } from "@/lib/theme";
import type { Project, SiteSettings } from "@/types/portfolio";

export function ProjectsPage({
  projects,
  settings,
}: {
  projects: Project[];
  settings?: SiteSettings;
}) {
  const [activeIdx, setActiveIdx] = useState(0);
  const cardElsRef = useRef<Record<string, HTMLAnchorElement | null>>({});
  const inverted = useThemeInverted();
  const isDark = !inverted;

  const validProjects = useMemo(
    () =>
      projects.filter((p) => {
        if (p.isPublished === false) return false;
        const lower = (p.title || "").trim().toLowerCase();
        return !(
          lower === "volrun" ||
          lower.includes("volrun") ||
          lower === "aurel" ||
          lower.includes("aurel")
        );
      }),
    [projects],
  );

  useEffect(() => {
    if (validProjects.length === 0) return;

    let rafId = 0;
    const updateActiveFromScroll = () => {
      rafId = 0;
      const targetY = window.innerHeight * 0.45;
      let bestIdx = 0;
      let bestDist = Number.POSITIVE_INFINITY;

      validProjects.forEach((project, idx) => {
        const slug = getProjectSlug(project);
        const el = cardElsRef.current[slug];
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const centerY = rect.top + rect.height / 2;
        const dist = Math.abs(centerY - targetY);
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = idx;
        }
      });

      setActiveIdx((prev) => (prev === bestIdx ? prev : bestIdx));
    };

    const scheduleUpdate = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateActiveFromScroll);
      }
    };

    updateActiveFromScroll();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
    };
  }, [validProjects]);

  const safeActiveIdx = Math.min(activeIdx, Math.max(0, validProjects.length - 1));
  const activeProject = validProjects[safeActiveIdx] || validProjects[0];

  const bgColor = isDark ? "#000000" : "#FFFFFF";
  const textPrimary = isDark ? "text-[#FFFFFF]" : "text-[#000000]";
  const textMuted = isDark ? "text-white/75" : "text-[#4A4A4A]";
  const textSubtle = isDark ? "text-white/65" : "text-[#555555]";
  const cardSurface = isDark ? "bg-[#0D0D0D]" : "bg-[#F5F5F5]";
  const navTheme = isDark ? "dark" : "light";
  const dribbbleUrl = settings?.dribbbleUrl || "https://dribbble.com/salmandesign64";
  const contactEmail = settings?.contactEmail || "salmandesign64@gmail.com";

  const openProject = (
    project: Project,
    idx: number,
    sourceEl?: Element | null,
  ) => {
    const slug = getProjectSlug(project);
    const imageSrc = getSelectedWorkImage(project.title, idx);
    const fallbackEl =
      sourceEl ||
      cardElsRef.current[slug]?.querySelector(`[data-transition-card="${slug}"]`) ||
      null;
    navigateWithImageTransition({
      targetPath: `/projects/${slug}`,
      imageSrc,
      slug,
      title: project.title,
      element: fallbackEl,
    });
  };

  return (
    <div
      data-nav-theme={navTheme}
      style={{ backgroundColor: bgColor }}
      className={`relative min-h-screen flex flex-col font-['Inter_Tight',sans-serif] transition-colors duration-300 select-none ${textPrimary}`}
    >
      <main data-nav-theme={navTheme} className="flex-1 w-full">
        <div className="w-full max-w-[1440px] mx-auto px-5 sm:px-8 md:px-12 lg:px-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Left Fixed/Sticky Editorial Summary Column (Matching Tutorial) */}
            <aside className="lg:col-span-4 lg:sticky lg:top-0 lg:h-screen pt-6 pb-8 lg:py-8 flex flex-col justify-between gap-10">
              <div className="flex items-center justify-between gap-4">
                <button
                  type="button"
                  id="portfolio-back-home-button"
                  onClick={() => navigateTo("/")}
                  className={`group min-h-[44px] inline-flex items-center gap-2 text-[13px] font-medium tracking-[-0.01em] cursor-pointer transition-opacity hover:opacity-70 ${textPrimary}`}
                >
                  <ArrowLeft className="w-3.5 h-3.5 stroke-[1.7] transition-transform duration-300 group-hover:-translate-x-0.5" />
                  <span>Back</span>
                </button>

                <div className="flex lg:hidden items-center gap-2">
                  <button
                    type="button"
                    aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
                    aria-pressed={!isDark}
                    onClick={() => setThemeInverted(!inverted)}
                    className={`w-11 h-11 flex items-center justify-center cursor-pointer transition-opacity hover:opacity-70 ${textPrimary}`}
                  >
                    {isDark ? (
                      <Sun className="w-[16px] h-[16px] stroke-[1.75]" />
                    ) : (
                      <Moon className="w-[16px] h-[16px] stroke-[1.75]" />
                    )}
                  </button>
                  <EditorialButton
                    id="portfolio-mobile-contact-button"
                    variant={isDark ? "dark" : "light"}
                    showArrow={false}
                    onClick={() => window.dispatchEvent(new CustomEvent("open-contact-modal"))}
                  >
                    Contact
                  </EditorialButton>
                </div>
              </div>

              <div className="lg:mb-auto lg:pt-8">
                <KineticText
                  as="h1"
                  text={"SELECTED\nPORTFOLIO"}
                  mode="controlled"
                  play
                  straight
                  delay={0.04}
                  charStagger={0.012}
                  lineStagger={0.07}
                  duration={SITE_MOTION.charDuration}
                  style={{ lineHeight: 0.92, letterSpacing: "-0.045em" }}
                  className={`text-[44px] sm:text-[54px] lg:text-[58px] xl:text-[64px] font-black uppercase ${textPrimary}`}
                />
                <SpringReveal
                  as="p"
                  mode="controlled"
                  play
                  delay={0.14}
                  y={14}
                  style={{ lineHeight: 1.42, letterSpacing: "-0.01em" }}
                  className={`mt-4 max-w-[300px] text-[13.5px] sm:text-[14px] font-normal ${textMuted}`}
                >
                  Selected client and studio work across packaging, identity, and web UI.
                </SpringReveal>

                <SpringReveal mode="controlled" play delay={0.2} y={12} className="hidden lg:block mt-7">
                  <EditorialButton
                    id="portfolio-contact-button"
                    variant={isDark ? "dark" : "light"}
                    onClick={() => window.dispatchEvent(new CustomEvent("open-contact-modal"))}
                  >
                    Start a Project
                  </EditorialButton>
                </SpringReveal>
              </div>

              <div className="hidden lg:grid grid-cols-2 gap-6 text-[12px]">
                <div className="flex flex-col gap-1">
                  <span className={textSubtle}>Contact</span>
                  <a
                    href={`mailto:${contactEmail}`}
                    onClick={(e) => {
                      e.preventDefault();
                      window.dispatchEvent(new CustomEvent("open-contact-modal"));
                    }}
                    className={`truncate hover:opacity-70 transition-opacity ${textPrimary}`}
                  >
                    {contactEmail}
                  </a>
                </div>
                <div className="flex flex-col gap-1">
                  <span className={textSubtle}>Dribbble</span>
                  <a
                    href={dribbbleUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex items-center gap-1 hover:opacity-70 transition-opacity ${textPrimary}`}
                  >
                    <span>@salmandesign64</span>
                    <ArrowUpRight className="w-3 h-3 stroke-[1.7]" />
                  </a>
                </div>
              </div>
            </aside>

            {/* Center Clean Vertical Stacked 4:3 Media Strip (Zero Box Grids) */}
            <section
              aria-label="Portfolio showcase"
              className="lg:col-span-5 py-2 lg:py-8 flex flex-col gap-4 sm:gap-5"
            >
              {validProjects.map((project, idx) => {
                const slug = getProjectSlug(project);
                const imageSrc = getSelectedWorkImage(project.title, idx);
                const isActive = idx === safeActiveIdx;

                return (
                  <a
                    key={project.id || slug}
                    ref={(el) => {
                      cardElsRef.current[slug] = el;
                    }}
                    href={`/projects/${slug}`}
                    data-project-index={idx}
                    data-cursor="project"
                    aria-label={`Open ${project.title} case study`}
                    onClick={(e) => {
                      e.preventDefault();
                      const mediaEl = e.currentTarget.querySelector(`[data-transition-card="${slug}"]`);
                      openProject(project, idx, mediaEl);
                    }}
                    className="group relative block cursor-pointer no-underline"
                  >
                    <div
                      data-transition-card={slug}
                      style={{ aspectRatio: "4 / 3" }}
                      className={`relative w-full aspect-[4/3] overflow-hidden rounded-none ${cardSurface}`}
                    >
                      <ResponsiveImage
                        src={imageSrc}
                        alt={project.title}
                        fit="cover"
                        loading={idx < 4 ? "eager" : "lazy"}
                        decoding="async"
                        referrerPolicy="no-referrer"
                        style={{ aspectRatio: "4 / 3" }}
                        className="w-full h-full rounded-none"
                        imgClassName={`transition-transform duration-[420ms] ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:scale-[1.025] ${
                          isActive ? "scale-[1.01]" : ""
                        }`}
                      />
                    </div>
                    <div className="mt-2.5 flex items-baseline justify-between lg:hidden">
                      <span className={`text-[16px] font-normal tracking-[-0.02em] ${textPrimary}`}>
                        {project.title}
                      </span>
                      <span className={`text-[11.5px] ${textSubtle}`}>{project.category}</span>
                    </div>
                  </a>
                );
              })}
            </section>

            {/* Right Sticky Active Scroll Project Title */}
            <aside className="hidden lg:flex lg:col-span-3 lg:sticky lg:top-0 lg:h-screen py-8 flex-col justify-between items-end text-right">
              <div className="flex items-center gap-4 text-[13px]">
                <button
                  type="button"
                  onClick={() => navigateTo("/")}
                  className={`min-h-[44px] inline-flex items-center px-1 cursor-pointer transition-opacity hover:opacity-70 ${textMuted}`}
                >
                  Home
                </button>
                <a
                  href={dribbbleUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`min-h-[44px] inline-flex items-center gap-1 px-1 transition-opacity hover:opacity-70 ${textMuted}`}
                >
                  <span>Dribbble</span>
                  <ArrowUpRight className="w-3 h-3 stroke-[1.7]" />
                </a>
                <button
                  type="button"
                  aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
                  aria-pressed={!isDark}
                  onClick={() => setThemeInverted(!inverted)}
                  className={`w-11 h-11 flex items-center justify-end cursor-pointer transition-opacity hover:opacity-70 ${textPrimary}`}
                >
                  {isDark ? (
                    <Sun className="w-[15px] h-[15px] stroke-[1.75]" />
                  ) : (
                    <Moon className="w-[15px] h-[15px] stroke-[1.75]" />
                  )}
                </button>
              </div>

              <div className="w-full my-auto flex flex-col items-end">
                {activeProject && (
                  <div className="w-full flex flex-col items-end">
                    <span className={`text-[11px] tabular-nums uppercase tracking-[0.14em] mb-2 ${textSubtle}`}>
                      {String(safeActiveIdx + 1).padStart(2, "0")} / {String(validProjects.length).padStart(2, "0")}
                    </span>

                    <div
                      aria-hidden="true"
                      className={`w-28 h-[1px] mb-4 overflow-hidden ${isDark ? "bg-white/15" : "bg-black/12"}`}
                    >
                      <div
                        style={{
                          transform: `scaleX(${(safeActiveIdx + 1) / Math.max(1, validProjects.length)})`,
                          transformOrigin: "left center",
                          transition: "transform 280ms cubic-bezier(0.23, 1, 0.32, 1)",
                        }}
                        className={`w-full h-full ${isDark ? "bg-white" : "bg-black"}`}
                      />
                    </div>

                    <AnimatePresence mode="wait">
                      <motion.button
                        key={getProjectSlug(activeProject)}
                        type="button"
                        id="portfolio-scroll-active-project"
                        data-cursor="project"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: SITE_MOTION.uiDuration, ease: SITE_MOTION.easeTuple }}
                        onClick={() => openProject(activeProject, safeActiveIdx)}
                        className="group min-h-[44px] flex flex-col items-end text-right cursor-pointer active:scale-[0.98]"
                      >
                        <span
                          style={{ lineHeight: 1.06, letterSpacing: "-0.03em" }}
                          className={`text-[26px] xl:text-[32px] font-medium transition-opacity duration-200 group-hover:opacity-75 ${textPrimary}`}
                        >
                          {activeProject.title}
                        </span>
                        <span className={`mt-1.5 text-[12.5px] ${textMuted}`}>
                          {activeProject.category}
                        </span>
                      </motion.button>
                    </AnimatePresence>
                  </div>
                )}
              </div>

              <span className={`text-[11.5px] tabular-nums ${textSubtle}`}>
                © {new Date().getFullYear()}
              </span>
            </aside>
          </div>
        </div>
      </main>

      <Footer settings={settings} />
    </div>
  );
}
