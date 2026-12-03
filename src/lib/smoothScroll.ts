import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const SCROLL_EASE = (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t));
const SCROLL_DURATION = 1.05;

let lenisInstance: Lenis | null = null;
let teardownFn: (() => void) | null = null;
const lockReasons = new Set<string>();

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function syncLenisLockState() {
  if (!lenisInstance) return;
  if (lockReasons.size > 0) {
    lenisInstance.stop();
  } else {
    lenisInstance.start();
  }
}

export function pauseSmoothScroll(reason: string) {
  lockReasons.add(reason);
  syncLenisLockState();
}

export function resumeSmoothScroll(reason: string) {
  lockReasons.delete(reason);
  syncLenisLockState();
}

export function getLenis(): Lenis | null {
  return lenisInstance;
}

export function scrollToTop() {
  const reduced = prefersReducedMotion();
  if (lenisInstance) {
    if (lenisInstance.scroll <= 1) return;
    lenisInstance.scrollTo(0, {
      immediate: reduced,
      duration: reduced ? 0 : SCROLL_DURATION,
      easing: SCROLL_EASE,
    });
  } else if (typeof window !== "undefined") {
    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  }
}

export function scrollToTarget(target: string | HTMLElement, offset = 0) {
  const reduced = prefersReducedMotion();
  if (lenisInstance) {
    const el = typeof target === "string" ? document.querySelector<HTMLElement>(target) : target;
    if (!el) return;
    lenisInstance.scrollTo(el, {
      offset,
      immediate: reduced,
      duration: reduced ? 0 : SCROLL_DURATION,
      easing: SCROLL_EASE,
    });
  } else if (typeof window !== "undefined") {
    const el = typeof target === "string" ? document.querySelector(target) : target;
    el?.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
  }
}

export function initSmoothScroll(): () => void {
  if (typeof window === "undefined") return () => {};
  teardownFn?.();

  ScrollTrigger.config({ ignoreMobileResize: true });

  const lenis = new Lenis({
    lerp: 0.092,
    orientation: "vertical",
    gestureOrientation: "vertical",
    smoothWheel: true,
    syncTouch: false,
    wheelMultiplier: 0.92,
    touchMultiplier: 1.0,
    infinite: false,
    autoRaf: false,
    autoResize: true,
    overscroll: true,
    allowNestedScroll: true,
    stopInertiaOnNavigate: true,
    respectReducedMotion: true,
  });

  lenisInstance = lenis;
  syncLenisLockState();
  lenis.on("scroll", ScrollTrigger.update);

  const tick = (time: number) => {
    lenis.raf(time * 1000);
  };
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);

  let destroyed = false;
  let rafId = 0;
  let hashTimer: number | null = null;

  const refresh = () => {
    cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(() => {
      if (destroyed || lenisInstance !== lenis) return;
      lenis.resize();
      ScrollTrigger.refresh();
    });
  };

  if (document.fonts?.ready) {
    document.fonts.ready.then(refresh);
  }

  const scrollToHash = () => {
    if (destroyed || lockReasons.has("page-transition")) return;
    const hash = window.location.hash;
    if (hash && hash.length > 1 && !hash.startsWith("#/")) {
      const target = document.querySelector<HTMLElement>(hash);
      if (target) scrollToTarget(target);
    }
  };

  if (window.location.hash && window.location.hash.length > 1 && !window.location.hash.startsWith("#/")) {
    hashTimer = window.setTimeout(scrollToHash, 180);
  }

  const onTransitionComplete = () => {
    if (hashTimer !== null) window.clearTimeout(hashTimer);
    hashTimer = window.setTimeout(scrollToHash, 60);
  };
  window.addEventListener("page-transition-complete", onTransitionComplete);

  const onHashLinkClick = (event: MouseEvent) => {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }
    const anchor = (event.target as HTMLElement | null)?.closest("a");
    if (!anchor || anchor.target === "_blank" || anchor.closest("[data-lenis-prevent]")) return;
    const href = anchor.getAttribute("href");
    if (!href || !href.startsWith("#")) return;
    if (href === "#top") {
      event.preventDefault();
      scrollToTop();
      return;
    }
    if (href.length <= 1) return;
    const target = document.querySelector<HTMLElement>(href);
    if (target) {
      event.preventDefault();
      scrollToTarget(target);
      return;
    }
    event.preventDefault();
    if (href === "#contact") {
      window.dispatchEvent(new CustomEvent("open-contact-modal"));
    } else if (href === "#projects") {
      window.dispatchEvent(
        new CustomEvent("trigger-page-transition", {
          detail: {
            targetPath: "/projects",
            title: "SELECTED WORKS",
            subtitle: "PORTFOLIO // ARCHIVE",
          },
        }),
      );
    } else {
      window.dispatchEvent(
        new CustomEvent("trigger-page-transition", {
          detail: {
            targetPath: `/${href}`,
            title: "SOLOMON",
            subtitle: "DIGITAL ATELIER",
          },
        }),
      );
    }
  };

  document.addEventListener("click", onHashLinkClick, { capture: true });

  const destroy = () => {
    if (destroyed) return;
    destroyed = true;
    cancelAnimationFrame(rafId);
    if (hashTimer !== null) window.clearTimeout(hashTimer);
    window.removeEventListener("page-transition-complete", onTransitionComplete);
    document.removeEventListener("click", onHashLinkClick, { capture: true });
    lenis.off("scroll", ScrollTrigger.update);
    gsap.ticker.remove(tick);
    gsap.ticker.lagSmoothing(500, 33);
    lenis.destroy();
    if (lenisInstance === lenis) lenisInstance = null;
    if (teardownFn === destroy) teardownFn = null;
  };

  teardownFn = destroy;
  return destroy;
}
