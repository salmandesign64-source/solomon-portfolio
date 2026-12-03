import { useEffect, useState } from "react";

/** Shared motion tokens aligned across CSS transitions, Motion components, and GSAP timelines. */
export const SITE_MOTION = {
  easeCss: "cubic-bezier(0.23, 1, 0.32, 1)",
  easeTuple: [0.23, 1, 0.32, 1] as const,
  easeInOutTuple: [0.77, 0, 0.175, 1] as const,
  gsapEntranceEase: "power3.out",
  gsapCharEase: "power4.out",
  uiDuration: 0.24,
  drawerDuration: 0.4,
  textRevealDuration: 0.62,
  charDuration: 0.68,
} as const;

const THEME_CHANGE_EVENT = "portfolio-theme-polarity-change";

export function getThemeInverted(): boolean {
  if (typeof document === "undefined") return false;
  return document.documentElement.dataset.heroTone === "light";
}

export function setThemeInverted(inverted: boolean): void {
  if (typeof document === "undefined") return;
  document.documentElement.dataset.heroTone = inverted ? "light" : "dark";
  window.dispatchEvent(new CustomEvent(THEME_CHANGE_EVENT, { detail: { inverted } }));
}

/** Reactively reads whether the global black/white section polarity is inverted. */
export function useThemeInverted(): boolean {
  const [inverted, setInverted] = useState<boolean>(getThemeInverted);

  useEffect(() => {
    const sync = () => setInverted(getThemeInverted());
    sync();
    window.addEventListener(THEME_CHANGE_EVENT, sync);
    return () => window.removeEventListener(THEME_CHANGE_EVENT, sync);
  }, []);

  return inverted;
}
