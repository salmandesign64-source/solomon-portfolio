import { ArrowLeft, ArrowRight, ArrowUpRight, Moon, Sun } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Footer } from "@/components/Footer";
import {
  EditorialButton,
  KineticText,
  ResponsiveImage,
  SpringReveal,
} from "@/components/MotionPrimitives";
import {
  getProjectGalleryImages,
  getSelectedWorkImage,
} from "@/lib/assets";
import {
  closeCaseStudyWithTransition,
  getProjectSlug,
  navigateTo,
  navigateWithImageTransition,
} from "@/lib/router";
import { SITE_MOTION, setThemeInverted, useThemeInverted } from "@/lib/theme";
import type { Project, SiteSettings } from "@/types/portfolio";

export function ProjectDetailPage({
  slug,
  projects,
  settings,
}: {
  slug: string;
  projects: Project[];
  settings?: SiteSettings;
}) {
  const inverted = useThemeInverted();
  const isDark = !inverted;
  const heroMediaRef = useRef<HTMLDivElement | null>(null);
  const [contentReady, setContentReady] = useState(false);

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

  const projectIdx = useMemo(() => {
    const normalized = (slug || "").trim().toLowerCase();
    const found = validProjects.findIndex(
      (p) => getProjectSlug(p) === normalized || p.slug?.toLowerCase() === normalized,
    );
    return found >= 0 ? found : 0;
  }, [validProjects, slug]);

  const project = validProjects[projectIdx] || validProjects[0];
  const nextIdx = validProjects.length > 0 ? (projectIdx + 1) % validProjects.length : 0;
  const nextProject = validProjects[nextIdx] || project;

  useEffect(() => {
    setContentReady(false);
    const onSettled = () => setContentReady(true);
    window.addEventListener("image-transition-settled", onSettled);
    const fallbackTimer = window.setTimeout(() => setContentReady(true), 920);
    return () => {
      window.removeEventListener("image-transition-settled", onSettled);
      window.clearTimeout(fallbackTimer);
    };
  }, [slug]);

  if (!project) {
    return null;
  }

  const projectSlug = getProjectSlug(project);
  const heroSrc = getSelectedWorkImage(project.title, projectIdx);
  const galleryImages = getProjectGalleryImages(project, projectIdx);
  const nextSlug = getProjectSlug(nextProject);
  const nextHeroSrc = getSelectedWorkImage(nextProject.title, nextIdx);
  const extHref = (project.projectUrl || project.externalUrl || "").trim();
  const dribbbleHref = extHref && extHref !== "#" ? extHref : "https://dribbble.com/salmandesign64";

  const bgColor = isDark ? "#000000" : "#FFFFFF";
  const textPrimary = isDark ? "text-[#FFFFFF]" : "text-[#000000]";
  const textMuted = isDark ? "text-white/75" : "text-[#4A4A4A]";
  const textSubtle = isDark ? "text-white/65" : "text-[#555555]";
  const cardSurface = isDark ? "bg-[#0D0D0D]" : "bg-[#F5F5F5]";
  const navTheme = isDark ? "dark" : "light";

  const handleClose = () => {
    closeCaseStudyWithTransition({
      imageSrc: heroSrc,
      slug: projectSlug,
      title: project.title,
      element: heroMediaRef.current,
      fallbackPath: "/projects",
    });
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (document.querySelector('[role="dialog"]')) return;
      closeCaseStudyWithTransition({
        imageSrc: heroSrc,
        slug: projectSlug,
        title: project.title,
        element: heroMediaRef.current,
        fallbackPath: "/projects",
      });
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [heroSrc, projectSlug, project.title]);

  return (
    <div
      data-nav-theme={navTheme}
      style={{ backgroundColor: bgColor }}
      className={`relative min-h-screen flex flex-col font-['Inter_Tight',sans-serif] transition-colors duration-300 select-none ${textPrimary}`}
    >
      <main data-nav-theme={navTheme} className="flex-1 w-full overflow-x-clip">
        <div className="w-full max-w-[1440px] mx-auto px-5 sm:px-8 md:px-12 lg:px-16">
          {/* Open Minimal Top Bar (Zero Box Grid) */}
          <header className="pt-6 sm:pt-8 pb-8 sm:pb-12 flex items-center justify-between gap-4">
            <button
              type="button"
              id="case-study-close-button"
              onClick={handleClose}
              className={`group min-h-[44px] inline-flex items-center gap-2.5 text-[13px] font-medium tracking-[-0.01em] cursor-pointer transition-opacity hover:opacity-70 ${textPrimary}`}
            >
              <ArrowLeft className="w-4 h-4 stroke-[1.7] transition-transform duration-300 group-hover:-translate-x-0.5" />
              <span>Close</span>
            </button>

            <div className="flex items-center gap-3 sm:gap-5 text-[13px]">
              <button
                type="button"
                onClick={() => navigateTo("/")}
                className={`hidden sm:inline-flex min-h-[44px] items-center px-1 cursor-pointer transition-opacity hover:opacity-70 ${textMuted}`}
              >
                Home
              </button>
              <button
                type="button"
                onClick={() => navigateTo("/projects")}
                className={`inline-flex min-h-[44px] items-center px-1 cursor-pointer transition-opacity hover:opacity-70 ${textMuted}`}
              >
                Portfolio
              </button>
              <a
                href={dribbbleHref}
                target="_blank"
                rel="noopener noreferrer"
                className={`hidden sm:inline-flex min-h-[44px] items-center gap-1 px-1 transition-opacity hover:opacity-70 ${textMuted}`}
              >
                <span>Dribbble</span>
                <ArrowUpRight className="w-3.5 h-3.5 stroke-[1.6]" />
              </a>
              <button
                type="button"
                aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
                aria-pressed={!isDark}
                onClick={() => setThemeInverted(!inverted)}
                className={`w-11 h-11 flex items-center justify-center cursor-pointer transition-opacity hover:opacity-70 ${textPrimary}`}
              >
                {isDark ? (
                  <Sun className="w-[15px] h-[15px] stroke-[1.75]" />
                ) : (
                  <Moon className="w-[15px] h-[15px] stroke-[1.75]" />
                )}
              </button>
              <EditorialButton
                id="case-study-contact-button"
                variant={isDark ? "dark" : "light"}
                showArrow={false}
                onClick={() => window.dispatchEvent(new CustomEvent("open-contact-modal"))}
              >
                Contact
              </EditorialButton>
            </div>
          </header>

          {/* Full-Bleed 4:3 Hero Showcase Image Target */}
          <div
            ref={heroMediaRef}
            data-transition-hero={projectSlug}
            style={{ aspectRatio: "4 / 3" }}
            className={`relative w-full aspect-[4/3] overflow-hidden rounded-none ${cardSurface}`}
          >
            <ResponsiveImage
              src={heroSrc}
              alt={project.title}
              fit="cover"
              loading="eager"
              decoding="async"
              referrerPolicy="no-referrer"
              style={{ aspectRatio: "4 / 3" }}
              className="w-full h-full rounded-none"
            />
          </div>

          {/* Sticky Left Project Name & Description + Right 4:3 Visuals */}
          <section
            aria-label="Case study visuals"
            className="pt-14 sm:pt-20 pb-20 sm:pb-28 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start"
          >
            <div className="lg:col-span-5 lg:sticky lg:top-28 flex flex-col gap-5">
              <KineticText
                as="h1"
                text={project.title}
                mode="controlled"
                play={contentReady}
                straight
                delay={0.04}
                charStagger={0.014}
                duration={SITE_MOTION.charDuration}
                style={{ lineHeight: 1.04, letterSpacing: "-0.038em" }}
                className={`text-[36px] sm:text-[46px] lg:text-[54px] font-normal ${textPrimary}`}
              />

              {(project.shortDescription || project.description) && (
                <SpringReveal
                  as="p"
                  mode="controlled"
                  play={contentReady}
                  delay={0.09}
                  y={12}
                  style={{ lineHeight: 1.24, letterSpacing: "-0.02em" }}
                  className={`text-[20px] sm:text-[24px] font-normal ${textMuted}`}
                >
                  {project.shortDescription || project.description}
                </SpringReveal>
              )}

              {project.description && project.description !== project.shortDescription && (
                <SpringReveal
                  as="p"
                  mode="controlled"
                  play={contentReady}
                  delay={0.13}
                  y={14}
                  style={{ lineHeight: 1.56, letterSpacing: "-0.01em" }}
                  className={`text-[14.5px] sm:text-[15.5px] font-normal ${textMuted}`}
                >
                  {project.description}
                </SpringReveal>
              )}

              <div className="pt-2 flex flex-wrap items-center gap-6 text-[12.5px]">
                <span className={textSubtle}>
                  {project.category} · {project.year || "2026"}
                </span>
                <a
                  href={dribbbleHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`inline-flex items-center gap-1 font-medium hover:opacity-70 transition-opacity ${textPrimary}`}
                >
                  <span>View on Dribbble</span>
                  <ArrowUpRight className="w-3.5 h-3.5 stroke-[1.7]" />
                </a>
              </div>
            </div>

            <div className="lg:col-span-7 flex flex-col gap-8 sm:gap-10">
              {galleryImages.map((imgUrl, idx) => (
                <SpringReveal
                  key={`${imgUrl}-${idx}`}
                  delay={idx < 2 ? idx * 0.04 : 0}
                  y={16}
                  duration={0.5}
                  scrollStart="top 88%"
                >
                  <div
                    data-frame-idx={idx}
                    style={{ aspectRatio: "4 / 3" }}
                    className={`w-full aspect-[4/3] overflow-hidden rounded-none ${cardSurface}`}
                  >
                    <ResponsiveImage
                      src={imgUrl}
                      alt={`${project.title} — visual ${idx + 1}`}
                      fit="cover"
                      loading={idx < 2 ? "eager" : "lazy"}
                      decoding="async"
                      referrerPolicy="no-referrer"
                      style={{ aspectRatio: "4 / 3" }}
                      className="w-full h-full rounded-none"
                    />
                  </div>
                </SpringReveal>
              ))}
            </div>
          </section>

          {/* Closing Statement + Next Project */}
          <div className="pt-8 pb-20 sm:pb-24 flex flex-col gap-10">
            <div className="flex flex-col items-start gap-6">
              <KineticText
                as="h2"
                text={"Ready to scope a brand system\nor product interface?"}
                straight
                charStagger={0.008}
                lineStagger={0.08}
                duration={SITE_MOTION.charDuration}
                scrollStart="top 88%"
                style={{ lineHeight: 1.08, letterSpacing: "-0.036em" }}
                className={`text-[28px] sm:text-[40px] lg:text-[48px] font-normal max-w-[780px] ${textPrimary}`}
              />
              <EditorialButton
                id="case-study-start-project-button"
                variant={isDark ? "dark" : "light"}
                onClick={() => window.dispatchEvent(new CustomEvent("open-contact-modal"))}
              >
                Start a Project
              </EditorialButton>
            </div>

            <a
              href={`/projects/${nextSlug}`}
              data-cursor="project"
              onClick={(e) => {
                e.preventDefault();
                const mediaEl = e.currentTarget.querySelector(`[data-transition-card="${nextSlug}"]`);
                navigateWithImageTransition({
                  targetPath: `/projects/${nextSlug}`,
                  imageSrc: nextHeroSrc,
                  slug: nextSlug,
                  title: nextProject.title,
                  element: mediaEl,
                });
              }}
              className="group flex flex-col sm:flex-row sm:items-center justify-between gap-6 pt-8 cursor-pointer no-underline"
            >
              <div className="flex flex-col gap-1.5">
                <span className={`text-[11px] uppercase tracking-[0.16em] ${textSubtle}`}>
                  Next Project
                </span>
                <div className="flex items-center gap-3">
                  <span
                    style={{ letterSpacing: "-0.03em" }}
                    className={`text-[26px] sm:text-[34px] font-normal ${textPrimary}`}
                  >
                    {nextProject.title}
                  </span>
                  <ArrowRight className="w-5 h-5 stroke-[1.6] transition-transform duration-300 group-hover:translate-x-1" />
                </div>
              </div>

              <div
                data-transition-card={nextSlug}
                style={{ aspectRatio: "4 / 3" }}
                className={`w-[220px] sm:w-[260px] aspect-[4/3] overflow-hidden rounded-none shrink-0 ${cardSurface}`}
              >
                <ResponsiveImage
                  src={nextHeroSrc}
                  alt={nextProject.title}
                  fit="cover"
                  loading="lazy"
                  decoding="async"
                  style={{ aspectRatio: "4 / 3" }}
                  className="w-full h-full rounded-none"
                  imgClassName="transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
                />
              </div>
            </a>
          </div>
        </div>
      </main>

      <Footer settings={settings} />
    </div>
  );
}
