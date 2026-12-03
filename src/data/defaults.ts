import { ASSETS, CTA_ORBIT_MEDIA, DRIBBBLE_MEDIA, getSelectedWorkImage } from "@/lib/assets";
import type {
  AboutContent,
  ApproachContent,
  CapabilitiesContent,
  CTAContent,
  HeroContent,
  OrbitItem,
  PortfolioSectionContent,
  PreloaderContent,
  Project,
  SiteSettings,
} from "@/types/portfolio";

export const SOCIAL_URLS = {
  behance: "https://www.behance.net/salmankhan604",
  dribbble: "https://dribbble.com/salmandesign64",
  linkedin: "https://www.linkedin.com/in/salmankhandesign/",
  contra: "https://contra.com/muhammad_salman_7fzoa5bs/work?r=muhammad_salman_7fzoa5bs",
} as const;

const GENERIC_SOCIAL_HOSTS = new Set([
  "https://behance.net",
  "https://www.behance.net",
  "https://dribbble.com",
  "https://www.dribbble.com",
  "https://linkedin.com",
  "https://www.linkedin.com",
  "https://contra.com",
  "https://www.contra.com",
]);

export function resolveSocialUrl(raw: string | undefined, fallback: string): string {
  const trimmed = (raw || "").trim();
  if (!trimmed) return fallback;
  const normalized = trimmed.replace(/\/+$/, "").toLowerCase();
  return GENERIC_SOCIAL_HOSTS.has(normalized) ? fallback : trimmed;
}

export function normalizeOrbitItems(rawOrbit?: OrbitItem[]): OrbitItem[] {
  const defaults = DEFAULT_CTA.orbitItems;
  if (!Array.isArray(rawOrbit) || rawOrbit.length === 0) return defaults;
  return defaults.map((def, idx) => {
    const item = rawOrbit[idx];
    const image = (item?.image || "").trim();
    return image.includes("firebasestorage.googleapis.com")
      ? { ...def, ...item, image }
      : def;
  });
}

export const DEFAULT_HERO: HeroContent = {
  headline: "Senior visual designer\nfor brands & products.",
  subheadline:
    "Brand identities, web apps, and packaging systems built from strategy through launch.",
  ctaText: "View Work",
  ctaUrl: "/projects",
  heroImageUrl: "",
  heroVideoUrl: "",
  backgroundMode: "image",
  backgroundColor: "#000000",
  backgroundOverlayOpacity: 0,
  dribbbleUrl: SOCIAL_URLS.dribbble,
  contraUrl: SOCIAL_URLS.contra,
  behanceUrl: SOCIAL_URLS.behance,
  linkedinUrl: SOCIAL_URLS.linkedin,
};

export const DEFAULT_PRELOADER: PreloaderContent = {
  enabled: true,
  label: "Selected work — 2026",
  backgroundColor: "#ffffff",
  textColor: "#121212",
  usePortfolioImages: true,
  images: [
    ASSETS.aureo,
    ASSETS.vela,
    ASSETS.ferma,
    ASSETS.kova,
    ASSETS.nuvia,
    ASSETS.neuroflow,
    ASSETS.zenith,
    ASSETS.brandIdentity,
  ],
};

export const DEFAULT_ABOUT: AboutContent = {
  sectionLabel: "About Me",
  heading: "Senior Visual Designer for\nBrand Identities and Digital Interfaces",
  description:
    "I lead design end-to-end across visual identities, web interfaces, and physical packaging—turning rough product concepts into finished systems built to ship.",
  aboutImageUrl: "",
  showDisciplines: false,
  disciplines: [
    "Visual Design",
    "UI/UX Design",
    "Brand Identity",
    "Digital Interfaces",
    "Design Systems",
    "Creative Direction",
  ],
  stats: [
    { value: "5+", label: "Years Experience" },
    { value: "30+", label: "Projects Completed" },
    { value: "20+", label: "Businesses Branded" },
  ],
  backgroundColor: "#ffffff",
  backgroundImageUrl: "",
  backgroundOverlayOpacity: 82,
};

export const DEFAULT_SETTINGS: SiteSettings = {
  siteTitle: "Solomon",
  designerName: "Solomon",
  designerTitle: "Senior Visual Designer",
  contactEmail: "salmandesign64@gmail.com",
  headerAvatarUrl: "",
  menuImageUrl: "",
  headerCtaText: "Let's Work Together",
  menuLabel: "Menu",
  studioTagline: "Studio · 2026",
  statusText: "Available for new projects • 2026",
  footerBio:
    "Brand identity, packaging, and product UI for founders and product teams.",
  footerWordmark: "SOLOMON",
  footerBackgroundColor: "#0A0A0A",
  footerBackgroundImageUrl: "",
  footerBackgroundOverlayOpacity: 75,
  footerInquiryTitle: "Inquiries",
  footerInquiryButtonText: "Start a project",
  footerInquiryButtonUrl: "#contact",
  footerInquiryAvailability: "Available for Q3/Q4 2026 design collaborations & advisory.",
  footerCopyright: "© 2026 Solomon. All Rights Reserved.",
  behanceUrl: SOCIAL_URLS.behance,
  dribbbleUrl: SOCIAL_URLS.dribbble,
  linkedinUrl: SOCIAL_URLS.linkedin,
  contraUrl: SOCIAL_URLS.contra,
  socialLinks: [
    { name: "Behance", url: SOCIAL_URLS.behance },
    { name: "Dribbble", url: SOCIAL_URLS.dribbble },
    { name: "LinkedIn", url: SOCIAL_URLS.linkedin },
    { name: "Contra", url: SOCIAL_URLS.contra },
    { name: "Email", url: "mailto:salmandesign64@gmail.com" },
  ],
  showLandingPortfolio: false,
};

export const DEFAULT_CAPABILITIES: CapabilitiesContent = {
  sectionTag: "What I Do",
  sectionSubtitle:
    "Brand systems, web interfaces, and packaging built for shipping products.",
  backgroundColor: "#0A0A0A",
  backgroundImageUrl: "",
  backgroundOverlayOpacity: 72,
  items: [
    {
      id: "cap-1",
      number: "01",
      title: "VISUAL DESIGN",
      category: "Art Direction & Editorial Systems",
      image: ASSETS.visualDesign,
      description: "",
    },
    {
      id: "cap-2",
      number: "02",
      title: "UI / UX",
      category: "Design Systems & Product Interfaces",
      image: ASSETS.uiUx,
      description: "",
    },
    {
      id: "cap-3",
      number: "03",
      title: "BRAND IDENTITY",
      category: "Logomarks, Guidelines & Typography",
      image: ASSETS.brandIdentity,
      description: "",
    },
    {
      id: "cap-4",
      number: "04",
      title: "DIGITAL EXPERIENCES",
      category: "Interactive Web & Motion Prototypes",
      image: ASSETS.digitalExperiences,
      description: "",
    },
  ],
};

export const DEFAULT_PORTFOLIO_SECTION: PortfolioSectionContent = {
  sectionTitle: "Portfolio",
  ctaText: "Explore All Works",
  ctaUrl: "/projects",
  maxItems: 8,
  backgroundColor: "#ffffff",
  backgroundImageUrl: "",
  backgroundOverlayOpacity: 82,
};

export const DEFAULT_APPROACH: ApproachContent = {
  sectionLabel: "My Approach",
  headlineLine1: "Thoughtful design.",
  headlineLine2: "Meaningful experiences.",
  description:
    "Every project moves from research and positioning to interface architecture, visual systems, and production handoff.",
  backgroundColor: "#000000",
  backgroundImageUrl: "",
  backgroundOverlayOpacity: 75,
  steps: [
    {
      id: "step-1",
      number: "01",
      title: "Discover",
      category: "Research & Exploration",
      headline: "Understanding the problem before creating the solution.",
      description: "Understand the problem, audience and bigger picture.",
      image: ASSETS.visualDesign,
    },
    {
      id: "step-2",
      number: "02",
      title: "Define",
      category: "Strategy & Direction",
      headline: "Establishing a clear direction for meaningful design.",
      description: "Establish a clear direction, structure and visual language.",
      image: ASSETS.brandIdentity,
    },
    {
      id: "step-3",
      number: "03",
      title: "Design",
      category: "Visual & Digital Design",
      headline: "Turning ideas into purposeful visual experiences.",
      description: "Turn ideas into purposeful, engaging visual experiences.",
      image: ASSETS.uiUx,
    },
    {
      id: "step-4",
      number: "04",
      title: "Refine",
      category: "Craft & Refinement",
      headline: "Making every detail feel intentional.",
      description: "Polish every detail until everything feels just right.",
      image: ASSETS.digitalExperiences,
    },
  ],
};

export const DEFAULT_CTA: CTAContent = {
  eyebrow: "",
  headline: "HAVE A PROJECT\nREADY TO SHIP?",
  description:
    "I design brand identities, packaging systems, and web apps built for teams moving from concept to launch.",
  primaryBtnText: "Let's Work Together",
  primaryBtnUrl:
    "mailto:salmandesign64@gmail.com?subject=Project%20Inquiry%20—%20Let's%20Work%20Together",
  secondaryBtnText: "View My Work",
  secondaryBtnUrl: "#projects",
  email: "salmandesign64@gmail.com",
  showOrbit: true,
  backgroundColor: "#ffffff",
  backgroundImageUrl: "",
  backgroundOverlayOpacity: 85,
  orbitItems: [
    { id: "orbit-1", title: "Zenith", category: "Drink Packaging", image: CTA_ORBIT_MEDIA.zenith },
    { id: "orbit-2", title: "NeuroFlow", category: "Web App UI", image: CTA_ORBIT_MEDIA.neuroflow },
    { id: "orbit-3", title: "Valence Fashion", category: "Web UI", image: CTA_ORBIT_MEDIA.valence },
    { id: "orbit-4", title: "Ferma", category: "Kombucha Packaging", image: CTA_ORBIT_MEDIA.ferma },
    { id: "orbit-5", title: "Nova", category: "Brand Identity", image: CTA_ORBIT_MEDIA.nova },
    { id: "orbit-6", title: "Flowday", category: "App UI", image: CTA_ORBIT_MEDIA.flowday },
    { id: "orbit-7", title: "Aureo", category: "Web App UI", image: CTA_ORBIT_MEDIA.aureo },
    { id: "orbit-8", title: "Vela", category: "Brand Identity", image: CTA_ORBIT_MEDIA.vela },
    { id: "orbit-9", title: "Nuvia", category: "Packaging Design", image: CTA_ORBIT_MEDIA.nuvia },
    { id: "orbit-10", title: "Kova", category: "Skincare Identity", image: CTA_ORBIT_MEDIA.kova },
  ],
};

export const DEFAULT_PROJECTS: Project[] = [
  {
    id: "project-1",
    title: "NeuroFlow",
    slug: "neuroflow",
    category: "Web App UI / SaaS",
    year: "2026",
    description:
      "A structured SaaS experience designed to simplify complex workflows. Clear hierarchy and thoughtful interactions make the product easier to navigate.",
    shortDescription:
      "Structured SaaS workflow interface with clear visual hierarchy.",
    projectUrl: "https://dribbble.com/shots/27707745-NeuroFlow-Web-UI",
    thumbnailUrl: DRIBBBLE_MEDIA.neuroflowCover,
    heroImageUrl: DRIBBBLE_MEDIA.neuroflowCover,
    galleryImages: [...DRIBBBLE_MEDIA.neuroflowGallery],
    orderIndex: 0,
    featuredOnLanding: true,
    landingOrderIndex: 0,
    isPublished: true,
  },
  {
    id: "project-1788449499395",
    title: "Flowday",
    slug: "flowday",
    category: "App UI / Mobile Product",
    year: "2026",
    description:
      "A focused productivity experience designed to simplify everyday planning. Clean interactions and intuitive flows help users stay organized with less effort.",
    shortDescription:
      "Focused productivity mobile app built around effortless daily planning.",
    projectUrl: "https://dribbble.com/shots/27719439-Flowday-App-UI",
    thumbnailUrl: DRIBBBLE_MEDIA.flowdayCover,
    heroImageUrl: DRIBBBLE_MEDIA.flowdayCover,
    galleryImages: [...DRIBBBLE_MEDIA.flowdayGallery],
    orderIndex: 1,
    featuredOnLanding: true,
    landingOrderIndex: 1,
    isPublished: true,
  },
  {
    id: "project-1788449679778",
    title: "Ferma",
    slug: "ferma",
    category: "Packaging & Brand Identity",
    year: "2026",
    description:
      "Organic fermented kombucha beverage identity and artisanal packaging system crafted for tactile shelf clarity and bold flavour character.",
    shortDescription:
      "Artisanal kombucha identity and bold illustrated can packaging system.",
    projectUrl: "https://dribbble.com/shots/27707699-Ferma-Kombucha-Drink-Packaging",
    thumbnailUrl: DRIBBBLE_MEDIA.fermaCover,
    heroImageUrl: DRIBBBLE_MEDIA.fermaCover,
    galleryImages: [...DRIBBBLE_MEDIA.fermaGallery],
    orderIndex: 2,
    featuredOnLanding: true,
    landingOrderIndex: 2,
    isPublished: true,
  },
  {
    id: "project-2",
    title: "Valence Fashion",
    slug: "valence-fashion",
    category: "Web UI / E-Commerce",
    year: "2026",
    description:
      "An editorial-inspired fashion experience focused on visual storytelling and discovery. Refined layouts and strong typography create a premium digital shopping experience.",
    shortDescription:
      "Editorial digital flagship focused on visual storytelling and typography.",
    projectUrl: "https://dribbble.com/shots/27719788-Valence-Fashion-Web-UI",
    thumbnailUrl: DRIBBBLE_MEDIA.valenceCover,
    heroImageUrl: DRIBBBLE_MEDIA.valenceCover,
    galleryImages: [...DRIBBBLE_MEDIA.valenceGallery],
    orderIndex: 3,
    featuredOnLanding: true,
    landingOrderIndex: 3,
    isPublished: true,
  },
  {
    id: "project-3",
    title: "Zenith",
    slug: "zenith",
    category: "Drink Packaging & Identity",
    year: "2026",
    description:
      "An energetic beverage packaging system designed to stand out on the shelf. Bold visual elements create a distinctive, memorable, and youthful product presence.",
    shortDescription:
      "Energetic electrolyte beverage packaging system built to own the shelf.",
    projectUrl: "https://dribbble.com/shots/27719625-Zenith-Drink-Packaging",
    thumbnailUrl: DRIBBBLE_MEDIA.zenithCover,
    heroImageUrl: DRIBBBLE_MEDIA.zenithCover,
    galleryImages: [...DRIBBBLE_MEDIA.zenithGallery],
    orderIndex: 4,
    featuredOnLanding: true,
    landingOrderIndex: 4,
    isPublished: true,
  },
  {
    id: "project-4",
    title: "Nova",
    slug: "nova",
    category: "Brand Identity & Systems",
    year: "2026",
    description:
      "A versatile identity built around simplicity, confidence, and contemporary design. The visual language balances a strong personality with long-term flexibility.",
    shortDescription:
      "Contemporary identity balancing distinct personality and modular flexibility.",
    projectUrl: "https://dribbble.com/shots/27719519-Nova-Brand-Identity",
    thumbnailUrl: DRIBBBLE_MEDIA.novaCover,
    heroImageUrl: DRIBBBLE_MEDIA.novaCover,
    galleryImages: [...DRIBBBLE_MEDIA.novaGallery],
    orderIndex: 5,
    featuredOnLanding: true,
    landingOrderIndex: 5,
    isPublished: true,
  },
  {
    id: "project-7",
    title: "Vela",
    slug: "vela",
    category: "Brand Identity",
    year: "2026",
    description:
      "A sophisticated identity built around minimalism and expressive typography. The visual system creates a timeless, confident, and distinctive brand presence.",
    shortDescription:
      "Sophisticated identity shaped by minimalism and expressive typography.",
    projectUrl: "https://dribbble.com/shots/27708072-Vela-Brand-Identity",
    thumbnailUrl: DRIBBBLE_MEDIA.velaCover,
    heroImageUrl: DRIBBBLE_MEDIA.velaCover,
    galleryImages: [...DRIBBBLE_MEDIA.velaGallery],
    orderIndex: 6,
    featuredOnLanding: true,
    landingOrderIndex: 6,
    isPublished: true,
  },
  {
    id: "project-8",
    title: "Aureo",
    slug: "aureo",
    category: "Web App UI",
    year: "2026",
    description:
      "A refined web application combining elegant visuals with functional UX. Designed to feel intuitive, modern, and effortless to navigate.",
    shortDescription:
      "Refined web application blending elegant visuals with intuitive UX.",
    projectUrl: "https://dribbble.com/shots/27708055-Aureo-Web-App-UI",
    thumbnailUrl: DRIBBBLE_MEDIA.aureoCover,
    heroImageUrl: DRIBBBLE_MEDIA.aureoCover,
    galleryImages: [...DRIBBBLE_MEDIA.aureoGallery],
    orderIndex: 7,
    featuredOnLanding: true,
    landingOrderIndex: 7,
    isPublished: true,
  },
  {
    id: "project-dribbble-crunch-club",
    title: "Crunch Club",
    slug: "crunch-club",
    category: "Packaging & Brand Identity",
    year: "2026",
    description:
      "Packaging should catch the eye and give the brand its own personality. For CRUNCH CLUB, I explored a bold, playful direction that brings the product and visual identity together.",
    shortDescription:
      "Bold, playful snack packaging uniting physical product and identity.",
    projectUrl: "https://dribbble.com/shots/27898302-CRUNCH-CLUB-Packaging-Design",
    thumbnailUrl: DRIBBBLE_MEDIA.crunchCover,
    heroImageUrl: DRIBBBLE_MEDIA.crunchCover,
    galleryImages: [...DRIBBBLE_MEDIA.crunchGallery],
    orderIndex: 8,
    featuredOnLanding: false,
    isPublished: true,
  },
  {
    id: "project-dribbble-vuja",
    title: "Vuja",
    slug: "vuja",
    category: "Brand Identity",
    year: "2026",
    description:
      "VUJA — A contemporary brand identity inspired by Middle Eastern architecture and geometric forms. Built around symmetry, structure, and a distinctive visual language.",
    shortDescription:
      "Architectural brand identity shaped by geometric symmetry and structure.",
    projectUrl: "https://dribbble.com/shots/27898297-VUJA-Brand-identity",
    thumbnailUrl: DRIBBBLE_MEDIA.vujaCover,
    heroImageUrl: DRIBBBLE_MEDIA.vujaCover,
    galleryImages: [...DRIBBBLE_MEDIA.vujaGallery],
    orderIndex: 9,
    featuredOnLanding: false,
    isPublished: true,
  },
  {
    id: "project-dribbble-frame",
    title: "Frame",
    slug: "frame",
    category: "Web App UI / Dashboard",
    year: "2026",
    description:
      "A modern web app designed around structured workflows, clear information, and seamless navigation. The interface combines a refined visual system with purposeful interactions for a focused digital experience.",
    shortDescription:
      "Production workflow web app combining structured clarity with calm UI.",
    projectUrl: "https://dribbble.com/shots/27778900-FRAME-Web-App-Dashboard",
    thumbnailUrl: DRIBBBLE_MEDIA.frameCover,
    heroImageUrl: DRIBBBLE_MEDIA.frameCover,
    galleryImages: [...DRIBBBLE_MEDIA.frameGallery],
    orderIndex: 10,
    featuredOnLanding: false,
    isPublished: true,
  },
  {
    id: "project-dribbble-mochi",
    title: "Mochi",
    slug: "mochi",
    category: "Packaging & Brand Identity",
    year: "2026",
    description:
      "A playful ice cream packaging system designed to feel bold, youthful, and instantly recognizable. Bright flavors, expressive typography, and clean visuals create a fun modern identity.",
    shortDescription:
      "Expressive ice cream packaging system driven by vivid flavor storytelling.",
    projectUrl: "https://dribbble.com/shots/27774339-MOCHI-Ice-Cream-Packaging",
    thumbnailUrl: DRIBBBLE_MEDIA.mochiCover,
    heroImageUrl: DRIBBBLE_MEDIA.mochiCover,
    galleryImages: [...DRIBBBLE_MEDIA.mochiGallery],
    orderIndex: 11,
    featuredOnLanding: false,
    isPublished: true,
  },
  {
    id: "project-dribbble-vault",
    title: "Vault",
    slug: "vault",
    category: "Brand Identity",
    year: "2026",
    description:
      "A bold cybersecurity identity built around trust, precision, and digital protection. The visual system combines a strong typographic presence with a modern security-focused aesthetic.",
    shortDescription:
      "Bold cybersecurity brand identity built on trust and precision.",
    projectUrl: "https://dribbble.com/shots/27774318-VAULT-Brand-Identity",
    thumbnailUrl: DRIBBBLE_MEDIA.vaultCover,
    heroImageUrl: DRIBBBLE_MEDIA.vaultCover,
    galleryImages: [...DRIBBBLE_MEDIA.vaultGallery],
    orderIndex: 12,
    featuredOnLanding: false,
    isPublished: true,
  },
  {
    id: "project-dribbble-morrow",
    title: "Morrow",
    slug: "morrow",
    category: "Food Packaging & Brand Identity",
    year: "2026",
    description:
      "A premium frozen food packaging system designed for modern, time-conscious lifestyles. Bold typography, editorial layouts, and refined food imagery create a distinctive shelf presence.",
    shortDescription:
      "Contemporary frozen meal packaging built with bold typographic confidence.",
    projectUrl: "https://dribbble.com/shots/27749095-MORROW-Food-Packaging",
    thumbnailUrl: DRIBBBLE_MEDIA.morrowCover,
    heroImageUrl: DRIBBBLE_MEDIA.morrowCover,
    galleryImages: [...DRIBBBLE_MEDIA.morrowGallery],
    orderIndex: 13,
    featuredOnLanding: false,
    isPublished: true,
  },
];

export const FALLBACK_GALLERY: Record<string, string[]> = {
  fintech: [
    "https://images.unsplash.com/photo-1559526324-4b87b5e36e44?auto=format&fit=crop&q=85&w=2000",
    "https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&q=85&w=2000",
    "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=85&w=2000",
    "https://images.unsplash.com/photo-1556742049-0a67c5574f73?auto=format&fit=crop&q=85&w=2000",
    "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=85&w=2000",
    "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&q=85&w=2000",
  ],
  packaging: [
    "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&q=85&w=2000",
    "https://images.unsplash.com/photo-1527661591475-527312dd65f5?auto=format&fit=crop&q=85&w=2000",
    "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&q=85&w=2000",
    "https://images.unsplash.com/photo-1508746829417-e6f548d8d6ed?auto=format&fit=crop&q=85&w=2000",
    "https://images.unsplash.com/photo-1547949003-9792a18a2601?auto=format&fit=crop&q=85&w=2000",
    "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&q=85&w=2000",
  ],
  tech: [
    "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=85&w=2000",
    "https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&q=85&w=2000",
    "https://images.unsplash.com/photo-1634017839464-5c339ebe3cb4?auto=format&fit=crop&q=85&w=2000",
    "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&q=85&w=2000",
    "https://images.unsplash.com/photo-1504639725590-34d0984388bd?auto=format&fit=crop&q=85&w=2000",
    "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&q=85&w=2000",
  ],
  luxury: [
    "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&q=85&w=2000",
    "https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&q=85&w=2000",
    "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&q=85&w=2000",
    "https://images.unsplash.com/photo-1542496658-e33a6d0d50f6?auto=format&fit=crop&q=85&w=2000",
    "https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&q=85&w=2000",
    "https://images.unsplash.com/photo-1523293182086-7651a899d37f?auto=format&fit=crop&q=85&w=2000",
  ],
  general: [
    "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&q=85&w=2000",
    "https://images.unsplash.com/photo-1512790182412-b19e6d62bc39?auto=format&fit=crop&q=85&w=2000",
    "https://images.unsplash.com/photo-1547887537-6158d64c35b3?auto=format&fit=crop&q=85&w=2000",
    "https://images.unsplash.com/photo-1508873696983-2df5293cb32f?auto=format&fit=crop&q=85&w=2000",
    "https://images.unsplash.com/photo-1517649763962-0c623266ddc0?auto=format&fit=crop&q=85&w=2000",
    "https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&q=85&w=2000",
  ],
};
