import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useMemo, useRef } from "react";
import { KineticText, SpringReveal } from "@/components/MotionPrimitives";
import { DEFAULT_ABOUT } from "@/data/defaults";
import { SITE_MOTION, useThemeInverted } from "@/lib/theme";
import type { AboutContent, StatMetric } from "@/types/portfolio";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const LEGACY_ABOUT_HEADINGS = [
  "i’m solomon, a senior visual designer",
  "i'm solomon, a senior visual designer",
  "senior visual and ui/ux designer with over five years",
  "a senior visual designer working across brand, graphic, and digital interfaces",
];

function parseStatMetric(stat: StatMetric | undefined, fallbackVal: number, fallbackSuffix: string, fallbackLabel: string) {
  const raw = stat?.value || "";
  const rawLabel = (stat?.label || fallbackLabel).trim();
  const formattedLabel =
    rawLabel === rawLabel.toUpperCase()
      ? rawLabel.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase())
      : rawLabel;

  const match = raw.match(/^(\d+)(.*)$/);
  if (match) {
    return {
      targetValue: parseInt(match[1], 10),
      suffix: match[2] || "+",
      label: formattedLabel,
    };
  }
  return {
    targetValue: fallbackVal,
    suffix: fallbackSuffix,
    label: formattedLabel,
  };
}

export function AboutSection({ content }: { content?: AboutContent }) {
  const about = content || DEFAULT_ABOUT;
  const sectionRef = useRef<HTMLElement | null>(null);
  const metricsWrapRef = useRef<HTMLDivElement | null>(null);
  const statRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const splitBgRef = useRef<HTMLDivElement | null>(null);

  const inverted = useThemeInverted();
  const sectionLabel = (about.sectionLabel || DEFAULT_ABOUT.sectionLabel || "About Me").trim();
  const rawBg = (about.backgroundColor || "#ffffff").trim();
  const bgColor = inverted ? "#000000" : rawBg;
  const primaryColor = inverted ? "#FFFFFF" : "#0A0A0A";
  const hairlineClass = inverted ? "border-white/[0.14]" : "border-black/[0.08]";
  const primaryTextClass = inverted ? "text-[#FFFFFF]" : "text-[#0A0A0A]";
  const labelTextClass = inverted ? "text-[#FFFFFF]" : "text-[#111111]";
  const mutedTextClass = inverted ? "text-white/65" : "text-[#555555]";
  const metricLabelClass = inverted ? "text-white/60" : "text-[#4A4A4A]";
  const bgImage = (about.backgroundImageUrl || "").trim();
  const overlayOpacity = Math.max(0, Math.min(96, about.backgroundOverlayOpacity ?? 82));

  const heading = useMemo(() => {
    const raw = (about.heading || "").trim();
    const lower = raw.toLowerCase();
    if (
      !raw ||
      LEGACY_ABOUT_HEADINGS.some((prefix) => lower.startsWith(prefix)) ||
      lower === "senior visual designer for brand identities and digital interfaces"
    ) {
      return DEFAULT_ABOUT.heading;
    }
    return raw;
  }, [about.heading]);

  const description = useMemo(
    () => (about.description || "").trim() || DEFAULT_ABOUT.description,
    [about.description],
  );

  const metrics = useMemo(() => {
    const source = Array.isArray(about.stats) && about.stats.length > 0 ? about.stats : DEFAULT_ABOUT.stats;
    return source.map((stat, idx) =>
      parseStatMetric(
        stat,
        idx === 0 ? 5 : idx === 1 ? 30 : 20,
        "+",
        stat?.label || `Metric ${idx + 1}`,
      ),
    );
  }, [about.stats]);

  useEffect(() => {
    const sectionEl = sectionRef.current;
    if (!sectionEl) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      splitBgRef.current
        ?.querySelectorAll(".split-bg-column")
        .forEach((col) => gsap.set(col, { yPercent: 0 }));
      statRefs.current.forEach((el, idx) => {
        if (el) el.textContent = String(metrics[idx]?.targetValue ?? 0);
      });
      return;
    }

    const ctx = gsap.context(() => {
      if (splitBgRef.current) {
        const cols = splitBgRef.current.querySelectorAll(".split-bg-column");
        const offsets = [14, 34, 54, 74];
        cols.forEach((col, idx) => {
          const fromY = offsets[idx] ?? 14 + idx * 20;
          gsap.fromTo(
            col,
            { yPercent: fromY },
            {
              yPercent: 0,
              ease: SITE_MOTION.gsapEntranceEase,
              scrollTrigger: {
                trigger: sectionEl,
                start: "top bottom",
                end: "top top",
                scrub: 0.55,
                invalidateOnRefresh: true,
              },
            },
          );
        });
      }

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionEl,
          start: "top 82%",
          toggleActions: "play none none none",
        },
      });

      if (metricsWrapRef.current) {
        const items = metricsWrapRef.current.querySelectorAll(".metric-item");
        gsap.set(items, { opacity: 0, y: 18, force3D: true });
        tl.to(items, { opacity: 1, y: 0, duration: 0.72, stagger: 0.08, ease: SITE_MOTION.gsapEntranceEase, force3D: true }, 0.12);
      }

      metrics.forEach((metric, idx) => {
        const targetEl = statRefs.current[idx];
        if (!targetEl) return;
        const counter = { val: 0 };
        tl.to(
          counter,
          {
            val: metric.targetValue,
            duration: 1.2,
            ease: "power2.out",
            onUpdate: () => {
              if (targetEl) targetEl.textContent = Math.round(counter.val).toString();
            },
            onComplete: () => {
              if (targetEl) targetEl.textContent = metric.targetValue.toString();
            },
          },
          0.16 + idx * 0.08,
        );
      });
    }, sectionEl);

    return () => ctx.revert();
  }, [metrics]);

  return (
    <section
      id="about"
      ref={sectionRef}
      data-nav-theme={inverted ? "dark" : "light"}
      style={{ color: primaryColor }}
      className={`relative z-20 w-full min-h-[100svh] flex flex-col overflow-hidden transition-colors duration-300 ${primaryTextClass}`}
    >
      {/* 4-Column Split Background Curtain */}
      <div
        ref={splitBgRef}
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none z-0 flex overflow-hidden w-full h-full"
      >
        {[0, 1, 2, 3].map((col) => (
          <div key={col} className="flex-1 relative h-full">
            <div
              style={{ backgroundColor: bgColor }}
              className="split-bg-column about-split-bg-col absolute -left-[2px] -right-[2px] inset-y-[-15%] will-change-transform transition-colors duration-300"
            />
          </div>
        ))}
      </div>

      <div className="relative z-10 w-full max-w-[1440px] mx-auto px-5 sm:px-8 md:px-12 lg:px-16 flex-1 flex flex-col">
        <div className="relative flex-1 grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
          {bgImage && (
            <div aria-hidden="true" className="absolute inset-0 z-0 pointer-events-none">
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

          {/* Left Column */}
          <div className="relative z-10 lg:col-span-5 pt-16 sm:pt-24 lg:pt-28 pb-8 lg:pb-20 lg:pr-10 flex flex-col justify-between gap-8">
            <div className="flex flex-col gap-6">
              <SpringReveal
                as="span"
                delay={0.04}
                y={14}
                scrollStart="top 88%"
                style={{
                  fontFamily: "'Inter Tight', sans-serif",
                  lineHeight: 1.38,
                  letterSpacing: "-0.015em",
                }}
                className={`about-primary-text inline-block text-[13.5px] sm:text-[14.5px] font-medium ${labelTextClass}`}
              >
                {sectionLabel}
              </SpringReveal>

              {about.aboutImageUrl && (
                <div className={`w-full max-w-[260px] aspect-[4/3] overflow-hidden border ${hairlineClass} ${inverted ? "bg-white/5" : "bg-black/5"}`}>
                  <img
                    src={about.aboutImageUrl}
                    alt={sectionLabel}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Right Column */}
          <div className="relative z-10 lg:col-span-7 flex flex-col justify-between">
            <div className="flex-1 pt-8 sm:pt-14 lg:pt-28 pb-12 sm:pb-14 lg:pb-16 flex flex-col justify-start">
              <div className="w-full max-w-[660px] flex flex-col">
                <KineticText
                  as="h2"
                  text={heading}
                  delay={0.05}
                  charStagger={0.011}
                  lineStagger={0.09}
                  duration={SITE_MOTION.charDuration}
                  scrollStart="top 88%"
                  style={{
                    fontFamily: "'Inter Tight', sans-serif",
                    lineHeight: 1.12,
                    letterSpacing: "-0.032em",
                  }}
                  className={`about-primary-text w-full text-[26px] sm:text-[32px] md:text-[34px] xl:text-[36px] font-normal ${primaryTextClass}`}
                />
                <SpringReveal
                  as="p"
                  delay={0.18}
                  y={16}
                  scrollStart="top 88%"
                  style={{
                    fontFamily: "'Inter Tight', sans-serif",
                    lineHeight: 1.48,
                    letterSpacing: "-0.01em",
                  }}
                  className={`about-muted-text mt-4 sm:mt-5 max-w-[490px] text-[13.5px] sm:text-[14.5px] font-normal ${mutedTextClass}`}
                >
                  {description}
                </SpringReveal>

                {about.showDisciplines &&
                  Array.isArray(about.disciplines) &&
                  about.disciplines.length > 0 && (
                    <SpringReveal delay={0.26} y={12} scrollStart="top 88%" className="flex flex-wrap gap-x-5 gap-y-2 pt-5">
                      {about.disciplines.map((disc, idx) => (
                        <span
                          key={`${disc}-${idx}`}
                          style={{
                            fontFamily: "'Inter Tight', sans-serif",
                            letterSpacing: "-0.01em",
                          }}
                          className={`about-muted-text text-[12px] font-normal ${mutedTextClass}`}
                        >
                          {disc}
                        </span>
                      ))}
                    </SpringReveal>
                  )}
              </div>
            </div>

            {/* Metrics */}
            <div ref={metricsWrapRef} className="pt-8 sm:pt-10 pb-14 sm:pb-16 lg:pb-20">
              <div className="w-full grid grid-cols-2 sm:grid-cols-3 gap-8 sm:gap-10">
                {metrics.map((metric, idx) => (
                  <div key={idx} className="metric-item flex flex-col items-start select-none">
                    <div
                      style={{
                        fontFamily: "'Inter Tight', sans-serif",
                        lineHeight: 0.96,
                        letterSpacing: "-0.04em",
                      }}
                      className={`about-primary-text flex items-start text-[48px] sm:text-[58px] lg:text-[64px] font-normal ${primaryTextClass}`}
                    >
                      <span
                        ref={(el) => {
                          statRefs.current[idx] = el;
                        }}
                        className="tabular-nums font-normal"
                      >
                        0
                      </span>
                      {metric.suffix && (
                        <span className="text-[22px] sm:text-[26px] lg:text-[28px] font-normal leading-none ml-1 mt-1">
                          {metric.suffix}
                        </span>
                      )}
                    </div>
                    <span
                      style={{
                        fontFamily: "'Inter Tight', sans-serif",
                        letterSpacing: "-0.01em",
                      }}
                      className={`about-muted-text text-[12px] sm:text-[13px] font-normal mt-3 leading-tight ${metricLabelClass}`}
                    >
                      {metric.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
