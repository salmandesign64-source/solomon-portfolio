import { MotionConfig } from "motion/react";
import React, { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { AboutSection } from "@/components/AboutSection";
import { ApproachSection } from "@/components/ApproachSection";
import { CapabilitiesSection } from "@/components/CapabilitiesSection";
import { CTASection } from "@/components/CTASection";
import { CurtainPreloader } from "@/components/CurtainPreloader";
import { CustomCursor } from "@/components/CustomCursor";
import { Footer } from "@/components/Footer";
import { Hero } from "@/components/Hero";
import { PageTransitionOverlay } from "@/components/PageTransitionOverlay";
import { PortfolioSection } from "@/components/PortfolioSection";
import { ProjectDetailPage } from "@/components/ProjectDetailPage";
import { ProjectsPage } from "@/components/ProjectsPage";
import { resolveImageUrl } from "@/lib/assets";
import { useSiteData } from "@/lib/firebase";
import { navigateTo, getProjectSlug, setCachedProjects, useRouter } from "@/lib/router";
import { initSmoothScroll } from "@/lib/smoothScroll";

const AdminPage = React.lazy(() =>
  import("@/components/AdminPage").then((m) => ({ default: m.AdminPage })),
);
const ContactModal = React.lazy(() =>
  import("@/components/ContactModal").then((m) => ({ default: m.ContactModal })),
);

export function App() {
  const { route } = useRouter();

  const [preloaderDone, setPreloaderDone] = useState(() => {
    if (typeof window === "undefined") return true;
    const path = window.location.pathname;
    const hash = window.location.hash;
    return (
      path.startsWith("/projects") ||
      path.startsWith("/admin") ||
      hash.startsWith("#/projects") ||
      hash.startsWith("#projects") ||
      hash.startsWith("#admin")
    );
  });

  const handlePreloaderComplete = useCallback(() => {
    setPreloaderDone(true);
  }, []);

  const [introRunKey, setIntroRunKey] = useState(0);

  useEffect(() => {
    const replay = () => {
      setPreloaderDone(false);
      setIntroRunKey((k) => k + 1);
    };
    window.addEventListener("replay-curtain-intro", replay);
    window.addEventListener("replay-preloader", replay);
    return () => {
      window.removeEventListener("replay-curtain-intro", replay);
      window.removeEventListener("replay-preloader", replay);
    };
  }, []);

  useEffect(() => {
    if (route.view === "admin") return;
    const teardown = initSmoothScroll();
    return () => teardown();
  }, [route.view]);

  const {
    hero,
    preloader,
    about,
    capabilities,
    portfolioSection,
    approach,
    cta,
    projects,
    publishedProjects,
    landingProjects,
    settings,
  } = useSiteData();

  const [contactOpen, setContactOpen] = useState(false);

  useEffect(() => {
    if (preloader.enabled === false && !preloaderDone) {
      setPreloaderDone(true);
      window.dispatchEvent(new CustomEvent("curtain-intro-revealing"));
      window.dispatchEvent(new CustomEvent("curtain-intro-show-header"));
    }
  }, [preloader.enabled, preloaderDone]);

  useEffect(() => {
    const open = () => setContactOpen(true);
    window.addEventListener("open-contact-modal", open);
    return () => window.removeEventListener("open-contact-modal", open);
  }, []);

  const allProjects = publishedProjects && publishedProjects.length > 0 ? publishedProjects : projects;
  const featuredProjects =
    landingProjects && landingProjects.length > 0 ? landingProjects : allProjects.slice(0, 8);

  useEffect(() => {
    if (allProjects && allProjects.length > 0) {
      setCachedProjects(allProjects);
    }
  }, [allProjects]);

  const preloaderImages = useMemo(() => {
    if (preloader.usePortfolioImages !== false) {
      return allProjects
        .map((p) => resolveImageUrl(p.thumbnailUrl || p.heroImageUrl, 960, 82, p.title))
        .filter(Boolean)
        .slice(0, 8);
    }
    return (preloader.images || []).filter(Boolean).slice(0, 8);
  }, [preloader.usePortfolioImages, preloader.images, allProjects]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen bg-[#ffffff] text-[#121212] flex flex-col font-sans selection:bg-[#121212] selection:text-[#ffffff] overflow-x-clip">
      <CustomCursor />
      <PageTransitionOverlay />

      {!preloaderDone && route.view === "home" && preloader.enabled !== false && (
        <CurtainPreloader
          key={`curtain-intro-run-${introRunKey}`}
          label={preloader.label || "Selected work — 2026"}
          backgroundColor={preloader.backgroundColor}
          textColor={preloader.textColor}
          heroImageUrl={hero.heroImageUrl || ""}
          images={preloaderImages}
          onComplete={handlePreloaderComplete}
        />
      )}

      <div key={route.view === "case-study" ? `case-study-${route.slug}` : route.view} className="w-full flex-1 flex flex-col">
        <Suspense fallback={null}>
          {route.view === "admin" && <AdminPage />}
        </Suspense>

        {route.view === "projects" && (
          <ProjectsPage projects={allProjects} settings={settings} />
        )}

        {route.view === "case-study" && (
          <ProjectDetailPage slug={route.slug} projects={allProjects} settings={settings} />
        )}

        {route.view === "home" && (
          <>
            <main className="flex-1 w-full overflow-x-clip">
              <Hero
                content={hero}
                wordmark={settings.footerWordmark || settings.designerName || "SOLOMON"}
                isPreloaderComplete={preloaderDone}
              />
              <AboutSection content={about} />
              <CapabilitiesSection content={capabilities} />
              <PortfolioSection projects={featuredProjects} sectionContent={portfolioSection} />
              <ApproachSection content={approach} />
              <CTASection content={cta} email={settings.contactEmail} projects={allProjects} />
            </main>
            <Footer settings={settings} />
          </>
        )}
      </div>

      <Suspense fallback={null}>
        <ContactModal
          isOpen={contactOpen}
          onClose={() => setContactOpen(false)}
          destinationEmail={settings.contactEmail}
        />
      </Suspense>
      </div>
    </MotionConfig>
  );
}
export default App;
