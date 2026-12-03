export interface HeroContent {
  headline: string;
  subheadline: string;
  ctaText: string;
  ctaUrl: string;
  heroImageUrl: string;
  heroVideoUrl: string;
  backgroundMode: "image" | "video" | "color" | string;
  backgroundColor: string;
  backgroundOverlayOpacity: number;
  dribbbleUrl: string;
  contraUrl: string;
  behanceUrl: string;
  linkedinUrl: string;
}

export interface PreloaderContent {
  enabled: boolean;
  label: string;
  backgroundColor: string;
  textColor: string;
  usePortfolioImages: boolean;
  images: string[];
}

export interface StatMetric {
  value: string;
  label: string;
}

export interface AboutContent {
  sectionLabel: string;
  heading: string;
  description: string;
  aboutImageUrl: string;
  showDisciplines: boolean;
  disciplines: string[];
  stats: StatMetric[];
  backgroundColor: string;
  backgroundImageUrl: string;
  backgroundOverlayOpacity: number;
}

export interface SocialLink {
  name: string;
  url: string;
}

export interface SiteSettings {
  siteTitle: string;
  designerName: string;
  designerTitle: string;
  contactEmail: string;
  headerAvatarUrl: string;
  menuImageUrl: string;
  headerCtaText: string;
  menuLabel: string;
  studioTagline: string;
  statusText: string;
  footerBio: string;
  footerWordmark: string;
  footerBackgroundColor: string;
  footerBackgroundImageUrl: string;
  footerBackgroundOverlayOpacity: number;
  footerInquiryTitle: string;
  footerInquiryButtonText: string;
  footerInquiryButtonUrl: string;
  footerInquiryAvailability: string;
  footerCopyright: string;
  behanceUrl: string;
  dribbbleUrl: string;
  linkedinUrl: string;
  contraUrl: string;
  socialLinks: SocialLink[];
  showLandingPortfolio: boolean;
}

export interface CapabilityItem {
  id: string;
  number: string;
  title: string;
  category: string;
  image: string;
  description: string;
}

export interface CapabilitiesContent {
  sectionTag: string;
  sectionSubtitle: string;
  backgroundColor: string;
  backgroundImageUrl: string;
  backgroundOverlayOpacity: number;
  items: CapabilityItem[];
}

export interface PortfolioSectionContent {
  sectionTitle: string;
  ctaText: string;
  ctaUrl: string;
  maxItems: number;
  backgroundColor: string;
  backgroundImageUrl: string;
  backgroundOverlayOpacity: number;
}

export interface ApproachStep {
  id: string;
  number: string;
  title: string;
  category: string;
  headline: string;
  description: string;
  image: string;
}

export interface ApproachContent {
  sectionLabel: string;
  headlineLine1: string;
  headlineLine2: string;
  description: string;
  backgroundColor: string;
  backgroundImageUrl: string;
  backgroundOverlayOpacity: number;
  steps: ApproachStep[];
}

export interface OrbitItem {
  id: string;
  title: string;
  category: string;
  image: string;
}

export interface CTAContent {
  eyebrow: string;
  headline: string;
  description: string;
  primaryBtnText: string;
  primaryBtnUrl: string;
  secondaryBtnText: string;
  secondaryBtnUrl: string;
  email: string;
  showOrbit: boolean;
  backgroundColor: string;
  backgroundImageUrl: string;
  backgroundOverlayOpacity: number;
  orbitItems: OrbitItem[];
}

export interface Project {
  id: string;
  title: string;
  slug: string;
  category: string;
  year: string;
  description: string;
  shortDescription?: string;
  projectUrl: string;
  externalUrl?: string;
  thumbnailUrl: string;
  heroImageUrl: string;
  galleryImages: string[];
  videos?: string[];
  orderIndex: number;
  featuredOnLanding?: boolean;
  landingOrderIndex?: number;
  isPublished?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface InquiryPayload {
  name: string;
  email: string;
  phone: string;
  message: string;
}

export type RouteState =
  | { view: "home" }
  | { view: "projects" }
  | { view: "case-study"; slug: string }
  | { view: "admin" };
