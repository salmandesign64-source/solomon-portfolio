import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight, ChevronsUp } from "lucide-react";
import { useInView } from "motion/react";
import React, { useEffect, useRef, useState } from "react";
import { EditorialButton, KineticText, RollingLabel, SpringReveal, WordmarkReveal } from "@/components/MotionPrimitives";
import { DEFAULT_SETTINGS, resolveSocialUrl, SOCIAL_URLS } from "@/data/defaults";
import { navigateTo } from "@/lib/router";
import { scrollToTarget, scrollToTop } from "@/lib/smoothScroll";
import { SITE_MOTION, useThemeInverted } from "@/lib/theme";
import type { SiteSettings } from "@/types/portfolio";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

interface FooterAnimatedLinkProps {
  label: string;
  href?: string;
  onClick?: (e: React.MouseEvent) => void;
  target?: string;
  rel?: string;
  className?: string;
  icon?: React.ReactNode;
}

/** Footer link or action button with staggered scroll entrance and rolling hover text. */
function FooterAnimatedLink({
  label,
  href,
  onClick,
  target,
  rel,
  className = "",
  icon,
}: FooterAnimatedLinkProps) {
  const [hovered, setHovered] = useState(false);

  const inner = (
    <>
      <RollingLabel label={label} isHovered={hovered} />
      {icon}
    </>
  );

  if (href) {
    return (
      <a
        href={href}
        target={target}
        rel={rel}
        onClick={onClick}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        className={`footer-stagger-item ${className}`.trim()}
      >
        {inner}
      </a>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`footer-stagger-item ${className}`.trim()}
    >
      {inner}
    </button>
  );
}

export function Footer({ settings }: { settings?: SiteSettings }) {
  const cfg = settings || DEFAULT_SETTINGS;
  const footerRef = useRef<HTMLElement | null>(null);
  useInView(footerRef, { once: true, amount: 0.1 });

  const [karachiTime, setKarachiTime] = useState("");

  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone: "Asia/Karachi",
    });
    const updateClock = () => setKarachiTime(fmt.format(new Date()));
    updateClock();
    const timer = window.setInterval(updateClock, 15000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const footerEl = footerRef.current;
    if (!footerEl || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const getScrollEnd = (ratio: number) => () => {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      return footerEl.getBoundingClientRect().top + window.scrollY - ratio * window.innerHeight <= maxScroll
        ? `top ${ratio * 100}%`
        : "max";
    };

    const ctx = gsap.context(() => {
      const parallaxShell = footerEl.querySelector(".footer-parallax-shell");
      if (parallaxShell) {
        gsap.fromTo(
          parallaxShell,
          { y: -42 },
          {
            y: 0,
            ease: "none",
            force3D: true,
            scrollTrigger: {
              trigger: footerEl,
              start: "top bottom",
              end: getScrollEnd(0.15),
              scrub: 0.7,
              refreshPriority: -1,
              invalidateOnRefresh: true,
            },
          },
        );
      }
      const staggerItems = Array.from(footerEl.querySelectorAll(".footer-stagger-item"));
      if (staggerItems.length > 0) {
        gsap.set(staggerItems, { opacity: 0, y: 16, force3D: true });
        gsap.to(staggerItems, {
          opacity: 1,
          y: 0,
          duration: SITE_MOTION.textRevealDuration,
          stagger: 0.045,
          delay: 0.08,
          ease: SITE_MOTION.gsapEntranceEase,
          force3D: true,
          scrollTrigger: {
            trigger: footerEl,
            start: "top 88%",
            toggleActions: "play none none none",
          },
        });
      }
    }, footerEl);

    return () => ctx.revert();
  }, []);

  const inverted = useThemeInverted();
  const designerName = cfg.designerName || "Solomon";
  const contactEmail = cfg.contactEmail || "salmandesign64@gmail.com";
  const footerBg = inverted ? "#FFFFFF" : cfg.footerBackgroundColor || "#0A0A0A";
  const primaryTextClass = inverted ? "text-[#0A0A0A]" : "text-white";
  const linkTextClass = inverted
    ? "text-black/65 hover:text-[#0A0A0A]"
    : "text-white/65 hover:text-white";
  const mutedTextClass = inverted ? "text-black/55" : "text-white/65";
  const subtleTextClass = inverted ? "text-black/45" : "text-white/40";
  const borderClass = inverted ? "border-black/[0.10]" : "border-white/[0.14]";
  const iconMutedClass = inverted
    ? "text-black/35 group-hover:text-black"
    : "text-white/35 group-hover:text-white";

  const menuItems = [
    { name: "Projects", href: "/projects" },
    { name: "About", href: "/#about" },
    { name: "What I Do", href: "/#capabilities" },
    { name: "Approach", href: "/#approach" },
    { name: "Contact", href: "#contact" },
  ];

  const defaultSocials = [
    { name: "Behance", url: SOCIAL_URLS.behance },
    { name: "Dribbble", url: SOCIAL_URLS.dribbble },
    { name: "LinkedIn", url: SOCIAL_URLS.linkedin },
    { name: "Contra", url: SOCIAL_URLS.contra },
  ];

  const socialFallbacks: Record<string, string> = {
    behance: SOCIAL_URLS.behance,
    dribbble: SOCIAL_URLS.dribbble,
    linkedin: SOCIAL_URLS.linkedin,
    contra: SOCIAL_URLS.contra,
  };

  const configuredSocials = [
    { name: "Behance", url: resolveSocialUrl(cfg.behanceUrl, SOCIAL_URLS.behance) },
    { name: "Dribbble", url: resolveSocialUrl(cfg.dribbbleUrl, SOCIAL_URLS.dribbble) },
    { name: "LinkedIn", url: resolveSocialUrl(cfg.linkedinUrl, SOCIAL_URLS.linkedin) },
    { name: "Contra", url: resolveSocialUrl(cfg.contraUrl, SOCIAL_URLS.contra) },
  ];

  const baseSocials =
    configuredSocials.length > 0
      ? configuredSocials
      : cfg.socialLinks && cfg.socialLinks.length > 0
        ? cfg.socialLinks
            .filter((s) => s.name && s.url && !s.url.startsWith("mailto:"))
            .map((s) => ({
              ...s,
              url: resolveSocialUrl(s.url, socialFallbacks[s.name.toLowerCase()] || s.url),
            }))
        : defaultSocials;

  const socialItems = baseSocials.some((s) => s.name.toLowerCase() === "contra")
    ? baseSocials
    : [...baseSocials, { name: "Contra", url: resolveSocialUrl(cfg.contraUrl, SOCIAL_URLS.contra) }];

  const handleMenuClick = (e: React.MouseEvent, item: { name: string; href: string }) => {
    e.preventDefault();
    if (item.name === "Contact" || item.href === "#contact") {
      window.dispatchEvent(new CustomEvent("open-contact-modal"));
      return;
    }
    if (item.href === "/projects") {
      if (window.location.pathname === "/projects") {
        scrollToTop();
      } else {
        navigateTo("/projects");
      }
      return;
    }
    if (item.href.includes("#")) {
      const hash = `#${item.href.split("#")[1]}`;
      if (window.location.pathname === "/" || window.location.pathname === "") {
        scrollToTarget(hash);
      } else {
        navigateTo(`/${hash}`);
      }
      return;
    }
    if (item.href.startsWith("/")) {
      navigateTo(item.href);
    }
  };

  return (
    <footer
      id="footer"
      ref={footerRef}
      data-nav-theme={inverted ? "light" : "dark"}
      style={{ backgroundColor: footerBg }}
      className={`relative z-40 w-full min-h-[100svh] flex flex-col justify-between ${primaryTextClass} font-['Inter_Tight',sans-serif] overflow-hidden select-none border-t ${borderClass} transition-colors duration-300`}
    >
      {cfg.footerBackgroundImageUrl && (
        <div aria-hidden="true" className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
          <img
            src={cfg.footerBackgroundImageUrl}
            alt=""
            className="w-full h-full object-cover object-center"
            referrerPolicy="no-referrer"
          />
          <div
            style={{
              backgroundColor: footerBg,
              opacity: (cfg.footerBackgroundOverlayOpacity ?? 75) / 100,
            }}
            className="absolute inset-0"
          />
        </div>
      )}

      {/* Content */}
      <div className="footer-parallax-shell relative z-10 flex-1 flex flex-col w-full max-w-[1440px] mx-auto px-5 sm:px-8 md:px-12 lg:px-16 will-change-transform">
        <div className={`flex-1 flex flex-col justify-between border-x ${borderClass}`}>
          <div className={`flex-1 grid grid-cols-1 lg:grid-cols-12 border-b ${borderClass}`}>
            {/* Left Info */}
            <div className={`lg:col-span-5 p-6 sm:p-8 lg:p-10 lg:border-r border-b lg:border-b-0 ${borderClass} flex flex-col justify-between gap-10 lg:min-h-[300px]`}>
              <div className="flex flex-col items-start gap-4">
                <button
                  type="button"
                  onClick={() => {
                    if (window.location.pathname === "/" || window.location.pathname === "") {
                      scrollToTop();
                    } else {
                      navigateTo("/");
                    }
                  }}
                  className={`font-['Inter_Tight',sans-serif] text-xl sm:text-2xl font-black tracking-[-0.055em] ${primaryTextClass} uppercase whitespace-nowrap leading-[0.82] w-fit hover:opacity-75 transition-opacity cursor-pointer text-left shrink-0`}
                >
                  <KineticText
                    as="span"
                    text={designerName.toUpperCase()}
                    charStagger={0.025}
                    duration={SITE_MOTION.textRevealDuration}
                    scrollStart="top 92%"
                  />
                </button>
                <SpringReveal
                  as="p"
                  delay={0.12}
                  y={16}
                  scrollStart="top 92%"
                  className={`text-[13.5px] sm:text-[14.5px] font-normal leading-[1.45] tracking-[-0.01em] ${mutedTextClass} max-w-[300px]`}
                >
                  {cfg.footerBio ||
                    "Designing thoughtful digital experiences, visual identities, and products that turn ideas into something people remember."}
                </SpringReveal>
              </div>

              <div className="footer-stagger-item">
                <EditorialButton
                  id="footer-start-project-button"
                  variant={inverted ? "light" : "dark"}
                  onClick={() => {
                    if (cfg.footerInquiryButtonUrl && cfg.footerInquiryButtonUrl.startsWith("http")) {
                      window.open(cfg.footerInquiryButtonUrl, "_blank", "noopener,noreferrer");
                    } else {
                      window.dispatchEvent(new CustomEvent("open-contact-modal"));
                    }
                  }}
                >
                  {cfg.footerInquiryButtonText || "Start a project"}
                </EditorialButton>
              </div>
            </div>

            {/* Right Columns */}
            <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-10">
              <div className="flex flex-col gap-4">
                <KineticText
                  as="span"
                  text="Menu"
                  charStagger={0.024}
                  duration={SITE_MOTION.textRevealDuration}
                  delay={0.08}
                  scrollStart="top 92%"
                  className={`text-[13.5px] sm:text-[14.5px] font-medium leading-[1.38] tracking-[-0.015em] ${primaryTextClass}`}
                />
                <ul className="flex flex-col gap-2">
                  {menuItems.map((item) => (
                    <li key={item.name}>
                      <FooterAnimatedLink
                        label={item.name}
                        href={item.href}
                        onClick={(e) => handleMenuClick(e, item)}
                        className={`inline-flex text-[13.5px] sm:text-[14.5px] font-normal leading-[1.45] tracking-[-0.01em] ${linkTextClass} transition-colors whitespace-nowrap cursor-pointer`}
                      />
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-col gap-4">
                <KineticText
                  as="span"
                  text="Social"
                  charStagger={0.024}
                  duration={SITE_MOTION.textRevealDuration}
                  delay={0.12}
                  scrollStart="top 92%"
                  className={`text-[13.5px] sm:text-[14.5px] font-medium leading-[1.38] tracking-[-0.015em] ${primaryTextClass}`}
                />
                <ul className="flex flex-col gap-2">
                  {socialItems.map((item) => (
                    <li key={item.name}>
                      <FooterAnimatedLink
                        label={item.name}
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`group inline-flex items-center gap-1 text-[13.5px] sm:text-[14.5px] font-normal leading-[1.45] tracking-[-0.01em] ${linkTextClass} transition-colors whitespace-nowrap`}
                        icon={
                          <ArrowUpRight className={`w-3 h-3 transition-colors ${iconMutedClass}`} />
                        }
                      />
                    </li>
                  ))}
                </ul>
              </div>

              <div className="col-span-2 sm:col-span-1 flex flex-col gap-4">
                <KineticText
                  as="span"
                  text="Contact"
                  charStagger={0.024}
                  duration={SITE_MOTION.textRevealDuration}
                  delay={0.16}
                  scrollStart="top 92%"
                  className={`text-[13.5px] sm:text-[14.5px] font-medium leading-[1.38] tracking-[-0.015em] ${primaryTextClass}`}
                />
                <div className="flex flex-col gap-2">
                  <FooterAnimatedLink
                    label={contactEmail}
                    href={`mailto:${contactEmail}?subject=Project%20Inquiry%20—%20${designerName}`}
                    onClick={(e) => {
                      e.preventDefault();
                      window.dispatchEvent(new CustomEvent("open-contact-modal"));
                    }}
                    className={`inline-flex text-[13.5px] sm:text-[14.5px] font-normal leading-[1.45] tracking-[-0.01em] ${linkTextClass} transition-colors w-fit max-w-full break-words cursor-pointer`}
                  />
                  <span className={`footer-stagger-item text-[13.5px] sm:text-[14.5px] font-normal leading-[1.45] tracking-[-0.01em] ${subtleTextClass} tabular-nums`}>
                    Karachi, PK{karachiTime ? ` · ${karachiTime}` : ""}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className={`px-6 sm:px-8 lg:px-10 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[12.5px] tracking-[-0.01em] ${mutedTextClass}`}>
            <span className="footer-stagger-item">
              {cfg.footerCopyright || `© ${new Date().getFullYear()} ${designerName}. All rights reserved.`}
            </span>
            <FooterAnimatedLink
              label="Back to top"
              onClick={scrollToTop}
              className={`group inline-flex items-center gap-1.5 w-fit ${linkTextClass} transition-colors cursor-pointer whitespace-nowrap`}
              icon={
                <ChevronsUp className="w-3.5 h-3.5 transition-transform duration-300 group-hover:-translate-y-0.5" />
              }
            />
          </div>
        </div>
      </div>

      {/* Giant Watermark Wordmark with Progressive Backdrop Blur */}
      <div className="relative z-10 w-full pointer-events-none pt-6 sm:pt-8 lg:pt-10 flex justify-center items-end overflow-hidden select-none">
        <div className="relative w-full flex justify-center items-end px-3 sm:px-6 overflow-x-clip">
          <WordmarkReveal
            text={(cfg.footerWordmark || designerName).toUpperCase()}
            charStagger={0.062}
            duration={1.08}
            scrollStart="top 94%"
            style={{
              lineHeight: 0.82,
              letterSpacing: "-0.055em",
              fontSize: "clamp(3.8rem, 19.2vw, 17.5rem)",
            }}
            className={`font-['Inter_Tight',sans-serif] font-black uppercase tracking-[-0.055em] select-none inline-block leading-[0.82] ${primaryTextClass} whitespace-nowrap translate-y-[8%]`}
          />
        </div>

        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[78%] pointer-events-none">
          {[
            { blur: "1px", mask: "linear-gradient(to bottom, transparent 0%, #000 20%, #000 40%, transparent 60%)" },
            { blur: "2px", mask: "linear-gradient(to bottom, transparent 20%, #000 40%, #000 60%, transparent 80%)" },
            { blur: "4px", mask: "linear-gradient(to bottom, transparent 40%, #000 60%, #000 80%, transparent 100%)" },
            { blur: "8px", mask: "linear-gradient(to bottom, transparent 60%, #000 80%, #000 100%, transparent 100%)" },
            { blur: "16px", mask: "linear-gradient(to bottom, transparent 80%, #000 100%, #000 100%, transparent 100%)" },
          ].map((layer, idx) => (
            <div
              key={idx}
              aria-hidden="true"
              className="absolute inset-0"
              style={{
                backdropFilter: `blur(${layer.blur})`,
                WebkitBackdropFilter: `blur(${layer.blur})`,
                maskImage: layer.mask,
                WebkitMaskImage: layer.mask,
              }}
            />
          ))}
        </div>
      </div>
    </footer>
  );
}
