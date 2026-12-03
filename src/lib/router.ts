import { useCallback, useEffect, useState } from "react";
import { DEFAULT_PROJECTS } from "@/data/defaults";
import { getLenis, scrollToTop } from "@/lib/smoothScroll";
import type { Project, RouteState } from "@/types/portfolio";

let cachedProjects: Project[] = [...DEFAULT_PROJECTS];
let transitionActive = false;

export function setCachedProjects(projects: Project[]) {
  if (Array.isArray(projects) && projects.length > 0) {
    cachedProjects = projects;
  }
}

export function getProjectSlug(project: Pick<Project, "slug" | "title">): string {
  if (project.slug && project.slug.trim()) {
    return project.slug.trim().toLowerCase();
  }
  return project.title
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function parseRoute(
  pathname = typeof window !== "undefined" ? window.location.pathname : "/",
  hash = typeof window !== "undefined" ? window.location.hash : "",
): RouteState {
  if (pathname.startsWith("/admin") || hash === "#admin" || hash.startsWith("#/admin")) {
    return { view: "admin" };
  }

  const normalizedHash = hash.replace(/^#\/?/, "").trim();
  if (normalizedHash === "projects" || normalizedHash === "projects/") {
    return { view: "projects" };
  }
  if (normalizedHash.startsWith("projects/")) {
    const slug = normalizedHash.replace(/^projects\//, "").split("/")[0].split("?")[0].trim();
    return slug ? { view: "case-study", slug } : { view: "projects" };
  }

  const normalizedPath = pathname.replace(/^\//, "").replace(/\/$/, "").trim();
  if (normalizedPath === "projects" || normalizedPath === "projects/") {
    return { view: "projects" };
  }
  if (normalizedPath.startsWith("projects/")) {
    const slug = normalizedPath.replace(/^projects\//, "").split("/")[0].split("?")[0].trim();
    return slug ? { view: "case-study", slug } : { view: "projects" };
  }

  return { view: "home" };
}

export function getTransitionMeta(path: string) {
  const route = parseRoute(path);
  if (route.view === "home") {
    return {
      title: "SOLOMON",
      subtitle: "DIGITAL ATELIER // INDEX",
      category: "Visual & Digital Interface Direction",
    };
  }
  if (route.view === "projects") {
    return {
      title: "SELECTED WORKS",
      subtitle: "PORTFOLIO // ARCHIVE",
      category: "Identity • Digital Products • Creative Systems",
    };
  }
  if (route.view === "case-study") {
    const slug = route.slug.toLowerCase();
    const project = cachedProjects.find(
      (item) => getProjectSlug(item) === slug || item.slug === slug,
    );
    return project
      ? {
          title: project.title.toUpperCase(),
          subtitle: "CASE STUDY // ARCHIVE",
          category: project.category || "Visual Systems & Interface",
        }
      : {
          title: route.slug.replace(/-/g, " ").toUpperCase(),
          subtitle: "CASE STUDY // ARCHIVE",
          category: "Visual Systems & Interface",
        };
  }
  if (route.view === "admin") {
    return {
      title: "CMS ADMIN",
      subtitle: "SYSTEM // CONTROL",
      category: "Portfolio Management Console",
    };
  }
  return { title: "SOLOMON", subtitle: "STUDIO // ARCHIVE" };
}

export interface NavigateOptions {
  replace?: boolean;
  immediate?: boolean;
  skipScrollReset?: boolean;
}

export interface RectSnapshot {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface ImageTransitionDetail {
  targetPath: string;
  imageSrc: string;
  slug: string;
  title?: string;
  sourceRect?: RectSnapshot | null;
  targetSelector: string;
  scrollYToRestore?: number;
  direction?: "forward" | "reverse";
}

interface OriginReturnContext {
  originPath: string;
  originScrollY: number;
  slug: string;
}

let lastOriginContext: OriginReturnContext | null = null;

function snapshotRect(el?: Element | null): RectSnapshot | null {
  if (!el) return null;
  const r = el.getBoundingClientRect();
  if (r.width <= 0 || r.height <= 0) return null;
  return { left: r.left, top: r.top, width: r.width, height: r.height };
}

export function getOriginReturnContext(): OriginReturnContext | null {
  return lastOriginContext;
}

export function navigateImmediate(path: string, options?: NavigateOptions) {
  if (typeof window === "undefined") return;
  const target = path.startsWith("/") ? path : `/${path}`;
  try {
    if (options?.replace) {
      window.history.replaceState(null, "", target);
    } else {
      window.history.pushState(null, "", target);
    }
  } catch {
    window.location.hash = `#${target.replace(/^\//, "")}`;
  }
  window.dispatchEvent(new CustomEvent("app-route-change"));
  window.dispatchEvent(new PopStateEvent("popstate"));
  if (!options?.skipScrollReset) {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    getLenis()?.scrollTo(0, { immediate: true });
  }
}

export function setTransitionActive(active: boolean) {
  transitionActive = active;
}

export function navigateWithImageTransition({
  targetPath,
  imageSrc,
  slug,
  title,
  element,
}: {
  targetPath: string;
  imageSrc: string;
  slug: string;
  title?: string;
  element?: Element | null;
}) {
  if (typeof window === "undefined") return;
  if (transitionActive) return;

  const currentPath = window.location.pathname || "/";
  if (!currentPath.startsWith("/projects/")) {
    lastOriginContext = {
      originPath: currentPath,
      originScrollY: window.scrollY || 0,
      slug,
    };
  }

  const detail: ImageTransitionDetail = {
    targetPath,
    imageSrc,
    slug,
    title,
    sourceRect: snapshotRect(element),
    targetSelector: `[data-transition-hero="${slug}"]`,
    direction: "forward",
  };
  window.dispatchEvent(new CustomEvent("trigger-image-flip-transition", { detail }));
}

export function closeCaseStudyWithTransition({
  imageSrc,
  slug,
  title,
  element,
  fallbackPath = "/projects",
}: {
  imageSrc: string;
  slug: string;
  title?: string;
  element?: Element | null;
  fallbackPath?: string;
}) {
  if (typeof window === "undefined") return;
  if (transitionActive) return;

  const ctx = lastOriginContext;
  lastOriginContext = null;
  const targetPath = ctx?.originPath || fallbackPath;
  const scrollYToRestore = typeof ctx?.originScrollY === "number" ? ctx.originScrollY : 0;

  const detail: ImageTransitionDetail = {
    targetPath,
    imageSrc,
    slug,
    title,
    sourceRect: snapshotRect(element),
    targetSelector: `[data-transition-card="${slug}"]`,
    scrollYToRestore,
    direction: "reverse",
  };
  window.dispatchEvent(new CustomEvent("trigger-image-flip-transition", { detail }));
}

export function navigateTo(path: string, options?: NavigateOptions) {
  if (typeof window === "undefined") return;
  const target = path.startsWith("/") ? path : `/${path}`;
  const current = window.location.pathname;
  if (target === current && !path.includes("#")) {
    scrollToTop();
    return;
  }
  if (options?.immediate || transitionActive) {
    navigateImmediate(target, options);
    return;
  }
  const meta = getTransitionMeta(target);
  window.dispatchEvent(
    new CustomEvent("trigger-page-transition", {
      detail: {
        targetPath: target,
        title: meta.title,
        subtitle: meta.subtitle,
        category: meta.category,
        options,
      },
    }),
  );
}

export function useRouter() {
  const [route, setRoute] = useState<RouteState>(() => parseRoute());

  useEffect(() => {
    const sync = () => setRoute(parseRoute());
    window.addEventListener("popstate", sync);
    window.addEventListener("hashchange", sync);
    window.addEventListener("app-route-change", sync);
    return () => {
      window.removeEventListener("popstate", sync);
      window.removeEventListener("hashchange", sync);
      window.removeEventListener("app-route-change", sync);
    };
  }, []);

  const navigate = useCallback((path: string, options?: NavigateOptions) => {
    navigateTo(path, options);
  }, []);

  return { route, navigate };
}
