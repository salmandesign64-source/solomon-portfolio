import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight } from "lucide-react";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { EditorialButton, KineticText, RollingText, SpringReveal } from "@/components/MotionPrimitives";
import { DEFAULT_CTA } from "@/data/defaults";
import { getFallbackImage, resolveImageUrl } from "@/lib/assets";
import { navigateTo } from "@/lib/router";
import { SITE_MOTION, useThemeInverted } from "@/lib/theme";
import type { CTAContent, OrbitItem, Project } from "@/types/portfolio";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const FALLBACK_ORBIT_ITEMS: OrbitItem[] = [
  {
    id: "orbit-1",
    title: "Verve Spatial OS",
    category: "Spatial UI & Haptics",
    image:
      "https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&q=80&w=800",
  },
  {
    id: "orbit-2",
    title: "Prism Form",
    category: "3D & Packaging",
    image:
      "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=800",
  },
  {
    id: "orbit-3",
    title: "Aethel Systems",
    category: "Monolithic Branding",
    image:
      "https://images.unsplash.com/photo-1502920917128-1aa500764cbd?auto=format&fit=crop&q=80&w=800",
  },
  {
    id: "orbit-4",
    title: "Kinesis Studio",
    category: "Interface & Motion",
    image:
      "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&q=80&w=800",
  },
  {
    id: "orbit-5",
    title: "Lumina Vision",
    category: "Optics & Hardware",
    image:
      "https://images.unsplash.com/photo-1512790182412-b19e6d62bc39?auto=format&fit=crop&q=80&w=800",
  },
  {
    id: "orbit-6",
    title: "Monolith Acoustic",
    category: "Sound Lab & Console",
    image:
      "https://images.unsplash.com/photo-1520333789090-1afc82db536a?auto=format&fit=crop&q=80&w=800",
  },
  {
    id: "orbit-7",
    title: "Zephyr Atelier",
    category: "Architectural Space",
    image:
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=800",
  },
  {
    id: "orbit-8",
    title: "Kroma Digital",
    category: "Generative Exhibition",
    image:
      "https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&q=80&w=800",
  },
  {
    id: "orbit-9",
    title: "Nexus Kinetic",
    category: "Autonomous Telemetry",
    image:
      "https://images.unsplash.com/photo-1634017839464-5c339ebe3cb4?auto=format&fit=crop&q=80&w=800",
  },
  {
    id: "orbit-10",
    title: "Strata Foundry",
    category: "Dynamic Variable Type",
    image:
      "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&q=80&w=800",
  },
];

export function CTASection({
  projects,
  content,
}: {
  projects?: Project[];
  content?: CTAContent;
  email?: string;
}) {
  const data = content || DEFAULT_CTA;
  const eyebrow = data.eyebrow || "Let's Create Something Distinct.";
  const rawHeadline = (data.headline || "HAVE A PROJECT\nWORTH MAKING REAL?").trim();

  const headlineLines = useMemo(() => {
    if (rawHeadline.includes("\n")) return rawHeadline.split("\n").filter(Boolean);
    if (
      rawHeadline.toLowerCase().includes("have a project") &&
      rawHeadline.toLowerCase().includes("worth making real")
    ) {
      return ["HAVE A PROJECT", "WORTH MAKING REAL?"];
    }
    const words = rawHeadline.split(/\s+/);
    if (words.length >= 4) {
      const mid = Math.ceil(words.length / 2);
      return [words.slice(0, mid).join(" "), words.slice(mid).join(" ")];
    }
    return [rawHeadline];
  }, [rawHeadline]);

  const description =
    data.description ||
    "I design thoughtful digital experiences, visual identities, and products that turn ideas into something people remember.";
  const primaryBtnText = data.primaryBtnText || "Let's Work Together";
  const secondaryBtnText = data.secondaryBtnText || "View My Work";
  const secondaryBtnUrl = data.secondaryBtnUrl || "#projects";
  const inverted = useThemeInverted();
  const showOrbit = data.showOrbit !== false;
  const rawBg = (data.backgroundColor || "#ffffff").trim();
  const bgColor = inverted ? "#0A0A0A" : rawBg;
  const bgImage = (data.backgroundImageUrl || "").trim();
  const overlayOpacity = Math.max(0, Math.min(96, data.backgroundOverlayOpacity ?? 85));

  const sectionRef = useRef<HTMLElement | null>(null);
  const splitBgRef = useRef<HTMLDivElement | null>(null);
  const orbitRingRef = useRef<HTMLDivElement | null>(null);
  const centerWrapRef = useRef<HTMLDivElement | null>(null);

  const [hoveredCardId, setHoveredCardId] = useState<string | null>(null);
  const [secondaryHovered, setSecondaryHovered] = useState(false);

  const angleRef = useRef(0);
  const mouseOffsetRef = useRef({ x: 0, y: 0 });
  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);
  const boundsCacheRef = useRef<DOMRect | null>(null);

  const [viewportSize, setViewportSize] = useState({
    width: typeof window !== "undefined" ? window.innerWidth : 1200,
    height: typeof window !== "undefined" ? window.innerHeight : 800,
  });

  useEffect(() => {
    const updateSize = () => {
      if (sectionRef.current) {
        const rect = sectionRef.current.getBoundingClientRect();
        setViewportSize({
          width: rect.width || window.innerWidth,
          height: rect.height || 800,
        });
      } else if (typeof window !== "undefined") {
        setViewportSize({ width: window.innerWidth, height: window.innerHeight });
      }
    };
    updateSize();
    window.addEventListener("resize", updateSize, { passive: true });
    return () => window.removeEventListener("resize", updateSize);
  }, []);

  const orbitItems = useMemo(() => {
    const source = data.orbitItems?.length ? data.orbitItems : FALLBACK_ORBIT_ITEMS;
    return source.map((item) => {
      const lower = (item.title || "").trim().toLowerCase();
      const matched = projects?.find((p) => {
        const pLower = (p.title || "").trim().toLowerCase();
        return pLower === lower || pLower.includes(lower) || lower.includes(pLower);
      });
      const fallbackProjectImg = matched?.heroImageUrl || matched?.thumbnailUrl;
      const resolved = resolveImageUrl(item.image, 340, 75, item.title);
      return {
        ...item,
        title: item.title,
        category: item.category,
        image: resolved || fallbackProjectImg || getFallbackImage(item.title),
      };
    });
  }, [data.orbitItems, projects]);

  const count = orbitItems.length;
  const isSmall = viewportSize.width < 640;
  const isMedium = viewportSize.width >= 640 && viewportSize.width < 1024;

  const radius = useMemo(() => {
    if (isSmall) return Math.max(266, Math.min(304, viewportSize.width * 0.72));
    if (isMedium) return Math.max(335, Math.min(395, viewportSize.width * 0.47));
    return Math.max(435, Math.min(488, viewportSize.width * 0.34));
  }, [viewportSize.width, isSmall, isMedium]);

  const cardW = isSmall ? 92 : isMedium ? 114 : 148;
  const cardH = isSmall ? 112 : isMedium ? 140 : 182;

  const positionCards = useCallback(() => {
    const total = count || 1;
    const parallaxX = mouseOffsetRef.current.x * 8;
    const parallaxY = mouseOffsetRef.current.y * 8;
    for (let i = 0; i < total; i++) {
      const el = cardRefs.current[i];
      if (!el) continue;
      const deg = (i * 360) / total + angleRef.current;
      const rad = (deg * Math.PI) / 180;
      const x = Math.cos(rad) * radius + parallaxX;
      const y = Math.sin(rad) * radius + parallaxY;
      const rot = deg + 90;
      el.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${rot}deg)`;
    }
  }, [radius, count]);

  useEffect(() => {
    positionCards();
  }, [positionCards]);

  useEffect(() => {
    const sectionEl = sectionRef.current;
    if (!sectionEl) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      positionCards();
      return;
    }

    const ctx = gsap.context(() => {
      const spinState = { angle: -36 };
      gsap.fromTo(
        spinState,
        { angle: -36 },
        {
          angle: 144,
          ease: "none",
          scrollTrigger: {
            trigger: sectionEl,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.65,
            refreshPriority: -1,
            invalidateOnRefresh: true,
          },
          onUpdate: () => {
            angleRef.current = spinState.angle;
            positionCards();
          },
        },
      );
    }, sectionEl);

    return () => ctx.revert();
  }, [positionCards, bgColor]);

  const handleMouseEnter = () => {
    if (sectionRef.current) {
      boundsCacheRef.current = sectionRef.current.getBoundingClientRect();
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect =
      boundsCacheRef.current ||
      (sectionRef.current ? (boundsCacheRef.current = sectionRef.current.getBoundingClientRect()) : null);
    if (!rect) return;
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const nx = (e.clientX - cx) / (rect.width / 2 || 1);
    const ny = (e.clientY - cy) / (rect.height / 2 || 1);
    mouseOffsetRef.current = {
      x: Math.max(-1, Math.min(1, nx)),
      y: Math.max(-1, Math.min(1, ny)),
    };
    positionCards();
  };

  const handleMouseLeave = () => {
    boundsCacheRef.current = null;
    mouseOffsetRef.current = { x: 0, y: 0 };
    setHoveredCardId(null);
    positionCards();
  };

  return (
    <section
      id="contact"
      ref={sectionRef}
      data-nav-theme={inverted ? "dark" : "light"}
      onMouseEnter={handleMouseEnter}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`relative z-30 md:-mt-[max(100vh,680px)] w-full min-h-[700px] sm:min-h-[820px] md:min-h-[100vh] lg:min-h-[960px] py-16 sm:py-22 lg:py-28 px-4 sm:px-8 md:px-12 ${
        inverted ? "bg-[#0A0A0A]" : "bg-[#ffffff]"
      } md:bg-transparent flex items-center justify-center overflow-hidden select-none`}
    >
      {/* Solid Split Background Layer */}
      <div
        ref={splitBgRef}
        aria-hidden="true"
        className="cta-bg-layer absolute inset-0 pointer-events-none z-0 flex overflow-hidden w-full h-full"
      >
        {[0, 1, 2, 3, 4].map((col) => (
          <div key={col} className="flex-1 relative h-full">
            <div
              style={{ backgroundColor: bgColor }}
              className={`cta-split-bg-col absolute -left-[2px] -right-[2px] inset-y-0 border-t transition-colors duration-300 ${
                inverted ? "border-white/[0.12]" : "border-black/[0.08]"
              }`}
            />
          </div>
        ))}
      </div>

      {bgImage && (
        <div aria-hidden="true" className="absolute inset-0 z-[1] pointer-events-none">
          <img
            src={bgImage}
            alt=""
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center"
          />
          <div
            style={{ backgroundColor: bgColor, opacity: overlayOpacity / 100 }}
            className="absolute inset-0"
          />
        </div>
      )}

      {/* Orbiting Cards (No Opacity / Scale Entrance Transition) */}
      {showOrbit && (
        <div
          ref={orbitRingRef}
          className="absolute inset-0 pointer-events-none overflow-hidden z-10 flex items-center justify-center"
        >
          {orbitItems.map((item, idx) => {
            const isCardHovered = hoveredCardId === item.id;
            return (
              <div
                key={item.id}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                style={{
                  width: cardW,
                  height: cardH,
                  position: "absolute",
                  transformOrigin: "center center",
                  zIndex: isCardHovered ? 50 : 20,
                }}
                onMouseEnter={() => setHoveredCardId(item.id)}
                onMouseLeave={() => setHoveredCardId(null)}
                data-cursor="project"
                className="group pointer-events-auto cursor-pointer will-change-transform"
              >
                <div
                  className={`relative w-full h-full rounded-none overflow-hidden bg-[#E8E6E1] transition-shadow duration-300 ease-out ${
                    isCardHovered
                      ? "shadow-[0_16px_36px_rgba(0,0,0,0.18)]"
                      : "shadow-[0_4px_16px_rgba(0,0,0,0.06)]"
                  }`}
                >
                  <img
                    src={resolveImageUrl(item.image, 340, 75, item.title)}
                    alt={item.title}
                    loading="lazy"
                    decoding="async"
                    width={cardW}
                    height={cardH}
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      const img = e.currentTarget;
                      if (!img.dataset.failed) {
                        img.dataset.failed = "true";
                        img.src = getFallbackImage(item.title);
                      }
                    }}
                    className="w-full h-full object-cover object-center select-none rounded-none"
                  />
                  <div className="hidden sm:block absolute bottom-0 inset-x-0 px-2.5 py-2 bg-[#000000]/90 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none">
                    <p className="text-[10px] sm:text-[11px] font-medium tracking-tight truncate font-['Inter_Tight']">
                      {item.title}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Center Content */}
      <div
        ref={centerWrapRef}
        className="relative z-30 max-w-[300px] sm:max-w-[520px] md:max-w-[600px] lg:max-w-[640px] mx-auto flex flex-col items-center text-center px-2 sm:px-4 py-4 sm:py-6 pointer-events-auto"
      >
        {eyebrow && (
          <SpringReveal delay={0.04} y={12} scrollStart="top 88%" className="mb-2.5 sm:mb-3.5">
            <span
              className={`cta-eyebrow-text inline-block text-[10px] sm:text-[11.5px] font-medium tracking-[0.2em] uppercase font-['Inter_Tight',sans-serif] transition-colors duration-300 ${
                inverted ? "text-white/65" : "text-[#555555]"
              }`}
            >
              {eyebrow}
            </span>
          </SpringReveal>
        )}

        <KineticText
          as="h2"
          text={headlineLines.join("\n")}
          delay={0.08}
          charStagger={0.015}
          lineStagger={0.1}
          duration={SITE_MOTION.charDuration}
          scrollStart="top 88%"
          lineClassName="sm:whitespace-nowrap"
          className={`cta-headline-text font-['Inter_Tight',sans-serif] text-[24px] xs:text-[26px] sm:text-[32px] md:text-[38px] lg:text-[43px] font-medium tracking-[-0.03em] leading-[1.08] mb-3 sm:mb-4 max-w-full transition-colors duration-300 ${
            inverted ? "text-[#FFFFFF]" : "text-[#121212]"
          }`}
        />

        <SpringReveal
          as="p"
          delay={0.22}
          y={16}
          scrollStart="top 88%"
          className={`cta-body-text font-['Inter_Tight',sans-serif] text-[13px] sm:text-[15px] md:text-[16px] font-normal leading-[20px] sm:leading-[24px] max-w-[270px] sm:max-w-[390px] md:max-w-[430px] mb-5 sm:mb-6 md:mb-7 tracking-tight whitespace-pre-line transition-colors duration-300 ${
            inverted ? "text-white/65" : "text-[#555555]"
          }`}
        >
          {description}
        </SpringReveal>

        <SpringReveal delay={0.3} y={14} scrollStart="top 90%" className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
          <EditorialButton
            id="cta-primary-action"
            variant={inverted ? "dark" : "light"}
            onClick={() => window.dispatchEvent(new CustomEvent("open-contact-modal"))}
            fullWidth
            className="sm:w-auto"
          >
            {primaryBtnText}
          </EditorialButton>

          <a
            id="cta-secondary-action"
            href={secondaryBtnUrl === "#projects" ? "/projects" : secondaryBtnUrl}
            onMouseEnter={() => setSecondaryHovered(true)}
            onMouseLeave={() => setSecondaryHovered(false)}
            onClick={(e) => {
              if (secondaryBtnUrl === "#projects" || secondaryBtnUrl.startsWith("/")) {
                e.preventDefault();
                navigateTo(secondaryBtnUrl === "#projects" ? "/projects" : secondaryBtnUrl);
              }
            }}
            className={`group w-full sm:w-auto h-[46px] sm:h-[48px] px-2 inline-flex items-center justify-center gap-2 font-['Inter_Tight',sans-serif] text-[13.5px] font-medium tracking-[-0.01em] transition-colors duration-300 cursor-pointer whitespace-nowrap ${
              inverted
                ? "text-white/70 hover:text-[#FFFFFF]"
                : "text-[#121212]/65 hover:text-[#000000]"
            }`}
          >
            <RollingText isHovered={secondaryHovered}>{secondaryBtnText}</RollingText>
            <ArrowRight className="w-3.5 h-3.5 stroke-[1.8] group-hover:translate-x-0.5 transition-transform duration-300 shrink-0" />
          </a>
        </SpringReveal>
      </div>
    </section>
  );
}
