import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight } from "lucide-react";
import { motion } from "motion/react";
import React, { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { SITE_MOTION } from "@/lib/theme";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const ROLL_EASE = SITE_MOTION.easeTuple;

export function RollingLabel({ label, isHovered }: { label: string; isHovered: boolean }) {
  return <RollingText isHovered={isHovered}>{label}</RollingText>;
}

export function RollingText({ children, isHovered }: { children: ReactNode; isHovered: boolean }) {
  return (
    <span className="relative block overflow-hidden leading-[1.15]">
      <motion.span
        animate={{ y: isHovered ? "-105%" : "0%" }}
        transition={{ duration: SITE_MOTION.uiDuration, ease: ROLL_EASE }}
        className="block"
      >
        {children}
      </motion.span>
      <motion.span
        aria-hidden="true"
        animate={{ y: isHovered ? "0%" : "105%" }}
        transition={{ duration: SITE_MOTION.uiDuration, ease: ROLL_EASE }}
        className="block absolute inset-0"
      >
        {children}
      </motion.span>
    </span>
  );
}

interface EditorialButtonProps {
  id?: string;
  href?: string;
  onClick?: (e: React.MouseEvent) => void;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  children: ReactNode;
  showArrow?: boolean;
  fullWidth?: boolean;
  variant?: "light" | "dark" | "outline-light" | "outline-dark";
  className?: string;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
  ariaLabel?: string;
}

export function EditorialButton({
  id,
  href,
  onClick,
  type = "button",
  disabled = false,
  children,
  showArrow = true,
  fullWidth = false,
  variant = "light",
  className = "",
  onMouseEnter,
  onMouseLeave,
  ariaLabel,
}: EditorialButtonProps) {
  const [hovered, setHovered] = useState(false);
  const surfaceClasses =
    variant === "dark"
      ? "bg-[#FFFFFF] text-[#000000] hover:bg-[#EAEAEA]"
      : variant === "outline-dark"
        ? "border border-white text-[#FFFFFF] bg-transparent hover:bg-[#FFFFFF] hover:text-[#000000]"
        : variant === "outline-light"
          ? "border border-black text-[#000000] bg-transparent hover:bg-[#000000] hover:text-[#FFFFFF]"
          : "bg-[#000000] text-[#FFFFFF] hover:bg-[#1A1A1A]";

  const handleEnter = () => {
    if (!disabled) {
      setHovered(true);
      onMouseEnter?.();
    }
  };

  const handleLeave = () => {
    setHovered(false);
    onMouseLeave?.();
  };

  const hasCustomWidth = /\bw-/.test(className);
  const sharedClasses = `group inline-flex items-center justify-center gap-3 h-[46px] sm:h-[48px] px-7 sm:px-8 rounded-none text-[13.5px] font-medium whitespace-nowrap shrink-0 select-none transition-[transform,background-color,color,border-color] duration-[220ms] ease-[cubic-bezier(0.23,1,0.32,1)] ${surfaceClasses} ${
    disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer active:scale-[0.97]"
  } ${fullWidth ? "w-full" : hasCustomWidth ? "" : "w-auto"} ${className}`;

  const content = (
    <>
      <span className="tracking-[-0.01em]">
        <RollingText isHovered={hovered && !disabled}>{children}</RollingText>
      </span>
      {showArrow && (
        <ArrowRight className="w-4 h-4 stroke-[1.8] transition-transform duration-[220ms] ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-x-0.5 shrink-0" />
      )}
    </>
  );

  if (href) {
    return (
      <a
        id={id}
        href={href}
        onClick={onClick}
        onMouseEnter={handleEnter}
        onMouseLeave={handleLeave}
        aria-label={ariaLabel}
        className={sharedClasses}
      >
        {content}
      </a>
    );
  }

  return (
    <button
      id={id}
      type={type}
      disabled={disabled}
      onClick={onClick}
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
      aria-label={ariaLabel}
      className={sharedClasses}
    >
      {content}
    </button>
  );
}

export const KINETIC_CHAR_INITIAL = {
  opacity: 0,
  scaleY: 0.16,
  scaleX: 1.14,
  skewX: -28,
  rotate: 4,
  yPercent: 48,
  transformOrigin: "0% 100%",
  force3D: true,
} as const;

export const KINETIC_CHAR_TO = {
  scaleY: 1,
  scaleX: 1,
  skewX: 0,
  rotate: 0,
  yPercent: 0,
  duration: SITE_MOTION.charDuration,
  ease: SITE_MOTION.gsapCharEase,
  force3D: true,
} as const;

export function KineticChars({
  text,
  charClassName = "kinetic-char",
  lineClassName = "",
  nowrapLines = false,
}: {
  text: string;
  charClassName?: string;
  lineClassName?: string;
  nowrapLines?: boolean;
}) {
  const lines = (text || "").split("\n");
  return (
    <>
      {lines.map((line, lineIdx) => {
        const words = line.split(" ").filter((w) => w.length > 0);
        return (
          <span
            key={lineIdx}
            data-kinetic-line={lineIdx}
            className={`block ${nowrapLines ? "whitespace-nowrap" : ""} ${lineClassName}`.trim()}
          >
            {words.map((word, wordIdx) => (
              <React.Fragment key={wordIdx}>
                <span className="inline-block whitespace-nowrap">
                  {Array.from(word).map((char, charIdx) => (
                    <span
                      key={charIdx}
                      className={`${charClassName} inline-block`}
                    >
                      {char}
                    </span>
                  ))}
                </span>
                {wordIdx < words.length - 1 ? " " : null}
              </React.Fragment>
            ))}
          </span>
        );
      })}
    </>
  );
}

function parseRootMargin(scrollStart: string): string {
  const match = scrollStart.match(/(\d+)%/);
  const pct = match ? parseInt(match[1], 10) : 85;
  return `0px 0px -${Math.max(0, Math.min(35, 100 - pct))}% 0px`;
}

const STRAIGHT_CHAR_INITIAL = {
  opacity: 0,
  yPercent: 108,
  scaleY: 1,
  scaleX: 1,
  skewX: 0,
  rotate: 0,
  transformOrigin: "50% 100%",
  force3D: true,
} as const;

interface KineticTextProps {
  text: string;
  as?: "div" | "span" | "h1" | "h2" | "h3" | "p";
  id?: string;
  className?: string;
  lineClassName?: string;
  style?: CSSProperties;
  mode?: "scroll" | "controlled";
  play?: boolean;
  delay?: number;
  charStagger?: number;
  lineStagger?: number;
  duration?: number;
  scrollStart?: string;
  nowrapLines?: boolean;
  straight?: boolean;
}

export function KineticText({
  text,
  as: Tag = "div",
  id,
  className = "",
  lineClassName = "",
  style,
  mode = "scroll",
  play = true,
  delay = 0,
  charStagger = 0.018,
  lineStagger = 0.12,
  duration = SITE_MOTION.charDuration,
  scrollStart = "top 84%",
  nowrapLines = false,
  straight = false,
}: KineticTextProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const hasPlayedRef = useRef(false);

  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const lineNodes = Array.from(container.querySelectorAll<HTMLElement>("[data-kinetic-line]"));
    const charNodes = Array.from(container.querySelectorAll<HTMLElement>(".kinetic-char"));
    if (charNodes.length === 0) return;

    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      gsap.set(charNodes, {
        opacity: 1,
        scaleY: 1,
        scaleX: 1,
        skewX: 0,
        rotate: 0,
        yPercent: 0,
        clearProps: "transform",
      });
      return;
    }

    let observer: IntersectionObserver | null = null;
    const ctx = gsap.context(() => {
      const initialVars = straight ? STRAIGHT_CHAR_INITIAL : KINETIC_CHAR_INITIAL;
      const resetChars = () => gsap.set(charNodes, initialVars);
      const animateChars = () => {
        const tl = gsap.timeline();
        lineNodes.forEach((lineEl, idx) => {
          const chars = Array.from(lineEl.querySelectorAll<HTMLElement>(".kinetic-char"));
          if (chars.length === 0) return;
          const startAt = delay + idx * lineStagger;
          tl.to(
            chars,
            {
              opacity: 1,
              duration: Math.min(0.36, duration * 0.42),
              stagger: charStagger,
              ease: "power2.out",
            },
            startAt,
          );
          tl.to(
            chars,
            {
              ...KINETIC_CHAR_TO,
              duration,
              stagger: charStagger,
            },
            startAt,
          );
        });
        return tl;
      };

      if (mode === "controlled") {
        resetChars();
        if (play) animateChars();
        return;
      }

      if (hasPlayedRef.current) {
        gsap.set(charNodes, {
          opacity: 1,
          scaleY: 1,
          scaleX: 1,
          skewX: 0,
          rotate: 0,
          yPercent: 0,
        });
        return;
      }

      resetChars();
      const triggerReveal = () => {
        if (hasPlayedRef.current) return;
        hasPlayedRef.current = true;
        animateChars();
        if (observer) {
          observer.disconnect();
          observer = null;
        }
      };

      const rect = container.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0 && rect.top < window.innerHeight * 0.9 && rect.bottom > 0) {
        triggerReveal();
        return;
      }

      if (typeof IntersectionObserver !== "undefined") {
        observer = new IntersectionObserver(
          (entries) => {
            for (const entry of entries) {
              if (entry.isIntersecting) {
                triggerReveal();
                break;
              }
            }
          },
          { rootMargin: parseRootMargin(scrollStart), threshold: 0.01 },
        );
        observer.observe(container);
      } else {
        triggerReveal();
      }
    }, containerRef);

    return () => {
      observer?.disconnect();
      ctx.revert();
    };
  }, [text, mode, play, delay, charStagger, lineStagger, duration, scrollStart, straight]);

  const Component = Tag as React.ElementType;
  return (
    <Component
      id={id}
      ref={containerRef}
      style={style}
      className={`${className} overflow-visible`.trim()}
    >
      <KineticChars text={text} lineClassName={lineClassName} nowrapLines={nowrapLines} />
    </Component>
  );
}

interface WordmarkRevealProps {
  text: string;
  mode?: "scroll" | "controlled";
  play?: boolean;
  delay?: number;
  charStagger?: number;
  duration?: number;
  scrollStart?: string;
  className?: string;
  style?: CSSProperties;
}

const WORDMARK_CHAR_INITIAL = {
  opacity: 0,
  yPercent: 112,
  scaleY: 1,
  scaleX: 1,
  skewX: 0,
  rotate: 0,
  transformOrigin: "50% 100%",
  force3D: true,
} as const;

const WORDMARK_CHAR_TO = {
  yPercent: 0,
  scaleY: 1,
  scaleX: 1,
  skewX: 0,
  rotate: 0,
  ease: SITE_MOTION.gsapCharEase,
  force3D: true,
} as const;

/**
 * Highlighted baseline-masked character wave for oversized display wordmarks ("SOLOMON").
 * Emerges cleanly letter-by-letter out of a baseline mask with smooth editorial deceleration.
 */
export function WordmarkReveal({
  text,
  mode = "scroll",
  play = true,
  delay = 0,
  charStagger = 0.068,
  duration = 1.08,
  scrollStart = "top 94%",
  className = "",
  style,
}: WordmarkRevealProps) {
  const wrapRef = useRef<HTMLSpanElement | null>(null);
  const hasPlayedRef = useRef(false);

  useLayoutEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;

    const chars = Array.from(wrap.querySelectorAll<HTMLElement>(".wordmark-char"));
    if (chars.length === 0) return;

    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      gsap.set(chars, { opacity: 1, ...WORDMARK_CHAR_TO, clearProps: "transform" });
      return;
    }

    let observer: IntersectionObserver | null = null;
    const ctx = gsap.context(() => {
      const reset = () => gsap.set(chars, WORDMARK_CHAR_INITIAL);
      const animateIn = () => {
        const tl = gsap.timeline({ delay });
        tl.to(
          chars,
          {
            opacity: 1,
            duration: Math.min(0.28, duration * 0.28),
            stagger: charStagger,
            ease: "power2.out",
          },
          0,
        );
        tl.to(
          chars,
          {
            ...WORDMARK_CHAR_TO,
            duration,
            stagger: charStagger,
          },
          0,
        );
      };

      if (mode === "controlled") {
        reset();
        if (play) animateIn();
        return;
      }

      if (hasPlayedRef.current) {
        gsap.set(chars, { opacity: 1, yPercent: 0, scaleY: 1, scaleX: 1, skewX: 0, rotate: 0 });
        return;
      }

      reset();
      const triggerReveal = () => {
        if (hasPlayedRef.current) return;
        hasPlayedRef.current = true;
        animateIn();
        if (observer) {
          observer.disconnect();
          observer = null;
        }
      };

      const rect = wrap.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0 && rect.top < window.innerHeight * 0.96 && rect.bottom > 0) {
        triggerReveal();
        return;
      }

      if (typeof IntersectionObserver !== "undefined") {
        observer = new IntersectionObserver(
          (entries) => {
            for (const entry of entries) {
              if (entry.isIntersecting) {
                triggerReveal();
                break;
              }
            }
          },
          { rootMargin: parseRootMargin(scrollStart), threshold: 0.01 },
        );
        observer.observe(wrap);
      } else {
        triggerReveal();
      }
    }, wrapRef);

    return () => {
      observer?.disconnect();
      ctx.revert();
    };
  }, [text, mode, play, delay, charStagger, duration, scrollStart]);

  return (
    <span ref={wrapRef} style={style} className={`inline-block whitespace-nowrap ${className}`.trim()}>
      {Array.from(text || "").map((char, idx) => (
        <span
          key={idx}
          className="inline-block overflow-hidden align-bottom py-[0.07em] -my-[0.07em] px-[0.16em] -mx-[0.16em]"
        >
          <span className="wordmark-char inline-block">
            {char === " " ? "\u00A0" : char}
          </span>
        </span>
      ))}
    </span>
  );
}

interface SpringRevealProps {
  children: ReactNode;
  as?: "div" | "span" | "p";
  id?: string;
  className?: string;
  style?: CSSProperties;
  mode?: "scroll" | "controlled";
  play?: boolean;
  delay?: number;
  y?: number;
  duration?: number;
  scrollStart?: string;
}

/** Smooth eased block reveal for supporting copy, eyebrows, and secondary UI. */
export function SpringReveal({
  children,
  as: Tag = "div",
  id,
  className = "",
  style,
  mode = "scroll",
  play = true,
  delay = 0,
  y = 20,
  duration = SITE_MOTION.textRevealDuration,
  scrollStart = "top 86%",
}: SpringRevealProps) {
  const elRef = useRef<HTMLElement | null>(null);
  const hasPlayedRef = useRef(false);

  useLayoutEffect(() => {
    const el = elRef.current;
    if (!el) return;

    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      gsap.set(el, { opacity: 1, y: 0, clearProps: "transform" });
      return;
    }

    let observer: IntersectionObserver | null = null;
    const ctx = gsap.context(() => {
      const animateIn = () => {
        const tl = gsap.timeline({ delay });
        tl.to(el, { opacity: 1, duration: Math.min(0.42, duration * 0.48), ease: "power2.out" }, 0);
        tl.to(el, { y: 0, duration, ease: SITE_MOTION.gsapEntranceEase, force3D: true }, 0);
      };

      if (mode === "controlled") {
        gsap.set(el, { opacity: 0, y, force3D: true });
        if (play) animateIn();
        return;
      }

      if (hasPlayedRef.current) {
        gsap.set(el, { opacity: 1, y: 0 });
        return;
      }

      gsap.set(el, { opacity: 0, y, force3D: true });
      const triggerReveal = () => {
        if (hasPlayedRef.current) return;
        hasPlayedRef.current = true;
        animateIn();
        if (observer) {
          observer.disconnect();
          observer = null;
        }
      };

      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0 && rect.top < window.innerHeight * 0.92 && rect.bottom > 0) {
        triggerReveal();
        return;
      }

      if (typeof IntersectionObserver !== "undefined") {
        observer = new IntersectionObserver(
          (entries) => {
            for (const entry of entries) {
              if (entry.isIntersecting) {
                triggerReveal();
                break;
              }
            }
          },
          { rootMargin: parseRootMargin(scrollStart), threshold: 0.01 },
        );
        observer.observe(el);
      } else {
        triggerReveal();
      }
    }, elRef);

    return () => {
      observer?.disconnect();
      ctx.revert();
    };
  }, [mode, play, delay, y, duration, scrollStart]);

  const Component = Tag as React.ElementType;
  return (
    <Component
      id={id}
      ref={elRef}
      style={style}
      className={className.trim()}
    >
      {children}
    </Component>
  );
}

interface ResponsiveImageProps {
  src: string;
  alt: string;
  srcSet?: string;
  sizes?: string;
  loading?: "lazy" | "eager";
  decoding?: "async" | "sync" | "auto";
  referrerPolicy?: React.HTMLAttributeReferrerPolicy;
  className?: string;
  imgClassName?: string;
  style?: CSSProperties;
  fit?: "cover" | "contain";
  onError?: React.ReactEventHandler<HTMLImageElement>;
  onLoad?: React.ReactEventHandler<HTMLImageElement>;
}

export function ResponsiveImage({
  src,
  alt,
  srcSet,
  sizes,
  loading = "lazy",
  decoding = "async",
  referrerPolicy = "no-referrer",
  className = "",
  imgClassName = "",
  style,
  fit = "cover",
  onError,
  onLoad,
}: ResponsiveImageProps) {
  const fitClass = fit === "contain" ? "object-contain" : "object-cover";
  return (
    <div style={style} className={`relative w-full h-full overflow-hidden ${className}`}>
      <div className={`relative w-full h-full flex items-center justify-center ${imgClassName}`}>
        <img
          src={src}
          srcSet={srcSet}
          sizes={sizes}
          alt={alt}
          loading={loading}
          decoding={decoding}
          referrerPolicy={referrerPolicy}
          onError={onError}
          onLoad={onLoad}
          className={`w-full h-full ${fitClass} object-center block select-none pointer-events-none`}
        />
      </div>
    </div>
  );
}
