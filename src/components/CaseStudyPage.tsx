import { ArrowLeft, ArrowRight, Grid3x3 } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useMemo, useState } from "react";
import { Footer } from "@/components/Footer";
import { GalleryLightbox } from "@/components/GalleryLightbox";
import { Header } from "@/components/Header";
import { ResponsiveImage } from "@/components/MotionPrimitives";
import { FALLBACK_GALLERY } from "@/data/defaults";
import { getProjectSlug, navigateTo } from "@/lib/router";
import { scrollToTop } from "@/lib/smoothScroll";
import type { Project, SiteSettings } from "@/types/portfolio";

function collectGallery(project: Project): string[] {
  const images: string[] = [];
  if (project.heroImageUrl) images.push(project.heroImageUrl);
  else if (project.thumbnailUrl) images.push(project.thumbnailUrl);

  if (Array.isArray(project.galleryImages)) {
    project.galleryImages.forEach((src) => {
      if (src && typeof src === "string" && src.trim().length > 0 && !images.includes(src.trim())) {
        images.push(src.trim());
      }
    });
  }
  if (project.thumbnailUrl && !images.includes(project.thumbnailUrl)) {
    images.push(project.thumbnailUrl);
  }

  if (images.length < 5) {
    const text = `${project.category || ""} ${project.title || ""} ${project.description || ""}`.toLowerCase();
    let bucket: keyof typeof FALLBACK_GALLERY = "general";
    if (/fintech|bank|pay|crypto|ledger/i.test(text)) bucket = "fintech";
    else if (/packag|tea|bottle|artisan|food|glass/i.test(text)) bucket = "packaging";
    else if (/ai|tech|code|cloud|telemetry|system|software|data/i.test(text)) bucket = "tech";
    else if (/luxury|watch|parfum|horology|atelier|car/i.test(text)) bucket = "luxury";

    const extra = FALLBACK_GALLERY[bucket] || FALLBACK_GALLERY.general;
    for (const url of extra) {
      if (images.length >= 6) break;
      if (!images.includes(url)) images.push(url);
    }
  }
  return images;
}

export function CaseStudyPage({
  slug,
  projects,
  settings,
}: {
  slug: string;
  projects: Project[];
  settings?: SiteSettings;
}) {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIdx, setLightboxIdx] = useState(0);

  useEffect(() => {
    scrollToTop();
  }, [slug]);

  const published = useMemo(() => projects.filter((p) => p.isPublished !== false), [projects]);

  const { currentProject, currentIndex } = useMemo(() => {
    const idx = published.findIndex(
      (p) => getProjectSlug(p) === slug || p.id === slug || p.slug === slug,
    );
    return idx !== -1
      ? { currentProject: published[idx], currentIndex: idx }
      : { currentProject: null, currentIndex: -1 };
  }, [published, slug]);

  const { prevProject, nextProject } = useMemo(() => {
    if (currentIndex === -1 || published.length <= 1) {
      return { prevProject: null, nextProject: null };
    }
    const prevIdx = (currentIndex - 1 + published.length) % published.length;
    const nextIdx = (currentIndex + 1) % published.length;
    return { prevProject: published[prevIdx], nextProject: published[nextIdx] };
  }, [published, currentIndex]);

  const gallery = useMemo(
    () => (currentProject ? collectGallery(currentProject) : []),
    [currentProject],
  );

  if (!currentProject) {
    return (
      <div className="min-h-screen bg-[#FAF9F6] text-[#121212] flex flex-col font-sans">
        <Header settings={settings} />
        <main className="flex-1 flex flex-col items-center justify-center px-6 pt-32 pb-20 text-center max-w-xl mx-auto">
          <span className="text-xs font-mono uppercase tracking-widest text-[#888888] mb-3">
            Case Study Not Found
          </span>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#141414] font-['Inter_Tight',sans-serif] mb-4">
            Project unavailable
          </h1>
          <p className="text-sm sm:text-base text-[#666666] mb-8 leading-relaxed">
            The case study you are looking for might have been moved or unpublished.
          </p>
          <button
            type="button"
            onClick={() => navigateTo("/projects")}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#141414] text-white text-xs sm:text-sm font-medium tracking-wide hover:bg-black transition-all cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Projects</span>
          </button>
        </main>
        <Footer settings={settings} />
      </div>
    );
  }

  return (
    <div
      data-nav-theme="light"
      className="relative min-h-screen bg-[#FAF9F6] text-[#121212] flex flex-col font-sans selection:bg-[#121212] selection:text-[#FAF9F6]"
    >
      <Header settings={settings} />

      <main
        data-nav-theme="light"
        className="flex-1 w-full pt-28 sm:pt-36 md:pt-40 pb-28 px-5 sm:px-8 md:px-12 lg:px-16 max-w-[1440px] mx-auto"
      >
        <nav
          aria-label="Breadcrumb"
          className="flex items-center justify-between gap-4 mb-8 sm:mb-14 border-b border-black/10 pb-6"
        >
          <button
            type="button"
            onClick={() => navigateTo("/projects")}
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium tracking-wide uppercase text-[#666666] hover:text-black transition-colors cursor-pointer group"
          >
            <ArrowLeft className="w-4 h-4 transform group-hover:-translate-x-1 transition-transform" />
            <span>Back to Projects</span>
          </button>

          <div className="flex items-center gap-2 text-xs font-mono tracking-wider uppercase text-[#888888]">
            <span className="hidden sm:inline">Index {String(currentIndex + 1).padStart(2, "0")}</span>
            <span className="hidden sm:inline">•</span>
            <span className="tabular-nums text-[#111111] font-semibold">
              {published.length} Case Studies
            </span>
          </div>
        </nav>

        <header className="mb-14 sm:mb-20">
          <div className="max-w-4xl">
            <span className="inline-block text-xs sm:text-sm font-mono uppercase tracking-widest text-[#777777] mb-3">
              {currentProject.category} // {currentProject.year || "2025"}
            </span>
            <h1 className="text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-bold tracking-tight text-[#141414] uppercase font-['Inter_Tight',sans-serif] leading-[0.95]">
              {currentProject.title}
            </h1>
          </div>

          <div className="mt-10 sm:mt-12 pt-8 border-t border-black/10 grid grid-cols-2 sm:grid-cols-4 gap-6 text-xs sm:text-sm">
            <div>
              <span className="block font-mono uppercase text-[#888888] text-[11px] mb-1">
                Discipline
              </span>
              <span className="font-medium text-[#141414]">{currentProject.category}</span>
            </div>
            <div>
              <span className="block font-mono uppercase text-[#888888] text-[11px] mb-1">
                Year
              </span>
              <span className="font-medium text-[#141414]">{currentProject.year || "2025"}</span>
            </div>
            <div>
              <span className="block font-mono uppercase text-[#888888] text-[11px] mb-1">
                Role
              </span>
              <span className="font-medium text-[#141414]">Lead Visual & Systems Designer</span>
            </div>
            <div>
              <span className="block font-mono uppercase text-[#888888] text-[11px] mb-1">
                Deliverables
              </span>
              <span className="font-medium text-[#141414]">Brand, UI/UX, Design Tokens</span>
            </div>
          </div>

          {(currentProject.description || currentProject.shortDescription) && (
            <div className="mt-10 max-w-3xl">
              <p className="text-base sm:text-lg md:text-xl text-[#333333] font-normal leading-relaxed">
                {currentProject.description || currentProject.shortDescription}
              </p>
            </div>
          )}
        </header>

        <section aria-label="Visual Gallery" className="space-y-10 sm:space-y-14 md:space-y-18">
          {gallery.map((src, idx) => (
            <motion.figure
              key={`${src}-${idx}`}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="w-full group cursor-pointer"
              onClick={() => {
                setLightboxIdx(idx);
                setLightboxOpen(true);
              }}
            >
              <div
                className="w-full aspect-[4/3] overflow-hidden rounded-sm bg-[#EAE8E3] border border-black/10 transition-shadow duration-300 group-hover:shadow-md"
                style={{ aspectRatio: "4 / 3" }}
              >
                <ResponsiveImage
                  src={src}
                  alt={`${currentProject.title} — visual asset ${idx + 1}`}
                  loading={idx < 2 ? "eager" : "lazy"}
                  referrerPolicy="no-referrer"
                  className="w-full h-full"
                />
              </div>
            </motion.figure>
          ))}
        </section>

        <nav aria-label="Project Pagination" className="mt-28 sm:mt-36 pt-12 border-t border-black/10">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
            {prevProject ? (
              <button
                type="button"
                onClick={() => navigateTo(`/projects/${getProjectSlug(prevProject)}`)}
                className="w-full sm:w-auto flex items-center gap-4 text-left group cursor-pointer p-3 rounded-lg hover:bg-black/5 transition-colors"
              >
                <div className="w-16 h-12 rounded-sm overflow-hidden bg-[#EAE8E3] border border-black/10 shrink-0">
                  <ResponsiveImage
                    src={prevProject.thumbnailUrl || prevProject.heroImageUrl}
                    alt={prevProject.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full"
                  />
                </div>
                <div>
                  <span className="flex items-center gap-1 text-[11px] font-mono uppercase text-[#888888]">
                    <ArrowLeft className="w-3 h-3 group-hover:-translate-x-1 transition-transform" />
                    <span>Previous Work</span>
                  </span>
                  <span className="block text-sm sm:text-base font-semibold text-[#141414] font-['Inter_Tight',sans-serif]">
                    {prevProject.title}
                  </span>
                </div>
              </button>
            ) : (
              <div />
            )}

            <button
              type="button"
              onClick={() => navigateTo("/projects")}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-black/15 bg-white text-xs sm:text-sm font-medium uppercase tracking-wider text-[#141414] hover:bg-[#141414] hover:text-white transition-all cursor-pointer shadow-xs"
            >
              <Grid3x3 className="w-3.5 h-3.5" />
              <span>All Projects</span>
            </button>

            {nextProject ? (
              <button
                type="button"
                onClick={() => navigateTo(`/projects/${getProjectSlug(nextProject)}`)}
                className="w-full sm:w-auto flex items-center justify-end gap-4 text-right group cursor-pointer p-3 rounded-lg hover:bg-black/5 transition-colors"
              >
                <div>
                  <span className="flex items-center justify-end gap-1 text-[11px] font-mono uppercase text-[#888888]">
                    <span>Next Work</span>
                    <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
                  </span>
                  <span className="block text-sm sm:text-base font-semibold text-[#141414] font-['Inter_Tight',sans-serif]">
                    {nextProject.title}
                  </span>
                </div>
                <div className="w-16 h-12 rounded-sm overflow-hidden bg-[#EAE8E3] border border-black/10 shrink-0">
                  <ResponsiveImage
                    src={nextProject.thumbnailUrl || nextProject.heroImageUrl}
                    alt={nextProject.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full"
                  />
                </div>
              </button>
            ) : (
              <div />
            )}
          </div>
        </nav>
      </main>

      <GalleryLightbox
        isOpen={lightboxOpen}
        images={gallery}
        currentIndex={lightboxIdx}
        projectTitle={currentProject.title}
        onClose={() => setLightboxOpen(false)}
        onIndexChange={setLightboxIdx}
      />

      <Footer settings={settings} />
    </div>
  );
}
