import { motion, useMotionValue, useSpring } from "motion/react";
import { useEffect, useState } from "react";

type CursorMode = "default" | "pointer" | "project" | "text";

export function CustomCursor() {
  const [mode, setMode] = useState<CursorMode>("default");
  const [pressed, setPressed] = useState(false);
  const [visible, setVisible] = useState(false);
  const [onDark, setOnDark] = useState(false);
  const [enabled, setEnabled] = useState(false);

  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);
  const springCfg = { damping: 25, stiffness: 320, mass: 0.18 };
  const ringX = useSpring(mouseX, springCfg);
  const ringY = useSpring(mouseY, springCfg);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      setEnabled(false);
      return;
    }

    setEnabled(true);
    document.body.classList.add("custom-cursor-active");
    let lastTarget: EventTarget | null = null;

    const onMouseMove = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
      setVisible((v) => v || true);

      const target = e.target as HTMLElement | null;
      if (!target || target === lastTarget) return;
      lastTarget = target;

      const themedAncestor = target.closest<HTMLElement>("[data-nav-theme], [data-theme]");
      const darkSurface = themedAncestor
        ? themedAncestor.getAttribute("data-nav-theme") === "dark" ||
          themedAncestor.getAttribute("data-theme") === "dark"
        : !!target.closest(".bg-\\[\\#0C0C0C\\], .bg-\\[\\#121212\\], .bg-black");
      setOnDark((prev) => (prev !== darkSurface ? darkSurface : prev));

      let nextMode: CursorMode = "default";
      if (target.closest('input, textarea, [contenteditable="true"]')) {
        nextMode = "text";
      } else if (target.closest('.project-card, [data-cursor="project"]')) {
        nextMode = "project";
      } else if (
        target.closest(
          'a, button, [role="button"], .cursor-pointer, [data-cursor="pointer"], .link-editorial',
        )
      ) {
        nextMode = "pointer";
      }
      setMode((prev) => (prev !== nextMode ? nextMode : prev));
    };

    const onDown = () => setPressed(true);
    const onUp = () => setPressed(false);
    const onLeave = () => setVisible(false);
    const onEnter = () => setVisible(true);
    const onRouteReset = () => {
      lastTarget = null;
      setMode("default");
    };

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("mousedown", onDown);
    window.addEventListener("mouseup", onUp);
    window.addEventListener("app-route-change", onRouteReset);
    window.addEventListener("trigger-image-flip-transition", onRouteReset);
    window.addEventListener("trigger-page-transition", onRouteReset);
    document.addEventListener("mouseleave", onLeave);
    document.addEventListener("mouseenter", onEnter);

    return () => {
      document.body.classList.remove("custom-cursor-active");
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("mouseup", onUp);
      window.removeEventListener("app-route-change", onRouteReset);
      window.removeEventListener("trigger-image-flip-transition", onRouteReset);
      window.removeEventListener("trigger-page-transition", onRouteReset);
      document.removeEventListener("mouseleave", onLeave);
      document.removeEventListener("mouseenter", onEnter);
    };
  }, [mouseX, mouseY]);

  if (!enabled) return null;

  const dotColor = onDark ? "bg-white" : "bg-[#121212]";
  const ringBorder = onDark
    ? mode === "pointer"
      ? "border-white/80"
      : "border-white/40"
    : mode === "pointer"
      ? "border-[#121212]/80"
      : "border-[#121212]/35";
  const ringBg = onDark
    ? mode === "pointer"
      ? "bg-white/12"
      : "bg-white/[0.04]"
    : mode === "pointer"
      ? "bg-black/[0.07]"
      : "bg-black/[0.03]";

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[9999] overflow-hidden select-none">
      <motion.div
        className="fixed top-0 left-0 pointer-events-none rounded-full"
        style={{
          x: mouseX,
          y: mouseY,
          translateX: "-50%",
          translateY: "-50%",
          opacity: visible && mode !== "text" && mode !== "project" ? 1 : 0,
          scale: mode === "pointer" ? 0 : pressed ? 0.7 : 1,
        }}
        transition={{ duration: 0.15 }}
      >
        <div className={`w-1.5 h-1.5 rounded-full ${dotColor} transition-colors duration-200`} />
      </motion.div>

      <motion.div
        className="fixed top-0 left-0 pointer-events-none flex items-center justify-center rounded-full will-change-transform"
        style={{
          x: ringX,
          y: ringY,
          translateX: "-50%",
          translateY: "-50%",
        }}
        animate={{
          opacity: visible && mode !== "text" ? 1 : 0,
          scale: pressed ? 0.88 : 1,
          width: mode === "project" ? 84 : mode === "pointer" ? 52 : 30,
          height: mode === "project" ? 84 : mode === "pointer" ? 52 : 30,
        }}
        transition={{
          width: { type: "spring", damping: 24, stiffness: 290 },
          height: { type: "spring", damping: 24, stiffness: 290 },
          scale: { duration: 0.15, ease: "easeOut" },
          opacity: { duration: 0.2 },
        }}
      >
        {mode === "project" ? (
          <motion.div
            initial={{ scale: 0.4, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.4, opacity: 0 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className={`w-full h-full rounded-full flex items-center justify-center shadow-xl backdrop-blur-xs border transition-colors duration-200 ${
              onDark
                ? "bg-white text-[#121212] border-white/20"
                : "bg-[#121212] text-white border-black/10"
            }`}
          >
            <span className="font-['Inter_Tight',sans-serif] text-[10px] font-semibold tracking-[0.24em] uppercase select-none">
              VIEW
            </span>
          </motion.div>
        ) : (
          <div className={`w-full h-full rounded-full border transition-colors duration-200 ${ringBorder} ${ringBg}`} />
        )}
      </motion.div>
    </div>
  );
}
