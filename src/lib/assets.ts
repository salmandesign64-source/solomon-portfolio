import aureoImg from "@/assets/aureo.webp";
import brandIdentityImg from "@/assets/brand-identity.webp";
import ctaZenithImg from "@/assets/cta/cta-01-zenith.png";
import ctaNeuroflowImg from "@/assets/cta/cta-02-neuroflow.png";
import ctaValenceImg from "@/assets/cta/cta-03-valence.png";
import ctaFermaImg from "@/assets/cta/cta-04-ferma.jpg";
import ctaNovaImg from "@/assets/cta/cta-05-nova.png";
import ctaFlowdayImg from "@/assets/cta/cta-06-flowday.png";
import ctaAureoImg from "@/assets/cta/cta-07-aureo.png";
import ctaVelaImg from "@/assets/cta/cta-08-vela.jpg";
import ctaNuviaImg from "@/assets/cta/cta-09-nuvia.png";
import ctaKovaImg from "@/assets/cta/cta-10-kova.png";
import digitalExperiencesImg from "@/assets/digital-experiences.webp";
import fermaImg from "@/assets/ferma.webp";
import kovaImg from "@/assets/kova.webp";
import neuroflowImg from "@/assets/neuroflow.webp";
import nuviaImg from "@/assets/nuvia.webp";
import preloader1Img from "@/assets/preloader-1.jpg";
import preloader2Img from "@/assets/preloader-2.jpg";
import preloader3Img from "@/assets/preloader-3.jpg";
import preloader4Img from "@/assets/preloader-4.jpg";
import preloader5Img from "@/assets/preloader-5.jpg";
import preloader6Img from "@/assets/preloader-6.jpg";
import preloader7Img from "@/assets/preloader-7.jpg";
import preloader8Img from "@/assets/preloader-8.jpg";
import uiUxImg from "@/assets/ui-ux.webp";
import velaImg from "@/assets/vela.webp";
import visualDesignImg from "@/assets/visual-design.webp";
import zenithImg from "@/assets/zenith.webp";
import type { Project } from "@/types/portfolio";

const SHOT_MODULES = import.meta.glob<string>("../assets/dribbble/shots/*/*.webp", {
  eager: true,
  import: "default",
});

function getShotAssets(slug: string): { cover: string; slides: string[] } {
  const prefix = `/shots/${slug}/`;
  const entries = Object.entries(SHOT_MODULES)
    .filter(([path]) => path.includes(prefix))
    .sort(([a], [b]) => a.localeCompare(b));

  let cover = "";
  const slides: string[] = [];

  for (const [path, url] of entries) {
    if (path.endsWith("/00-cover.webp")) {
      cover = url;
    } else {
      slides.push(url);
    }
  }

  if (!cover && slides.length > 0) {
    cover = slides[0];
  }
  return {
    cover,
    slides: slides.length > 0 ? slides : cover ? [cover] : [],
  };
}

const SHOT_ASSETS = {
  neuroflow: getShotAssets("neuroflow"),
  flowday: getShotAssets("flowday"),
  ferma: getShotAssets("ferma"),
  valence: getShotAssets("valence-fashion"),
  zenith: getShotAssets("zenith"),
  nova: getShotAssets("nova"),
  vela: getShotAssets("vela"),
  aureo: getShotAssets("aureo"),
  crunch: getShotAssets("crunch-club"),
  vuja: getShotAssets("vuja"),
  frame: getShotAssets("frame"),
  mochi: getShotAssets("mochi"),
  vault: getShotAssets("vault"),
  morrow: getShotAssets("morrow"),
} as const;

export const ASSETS = {
  aureo: aureoImg,
  brandIdentity: brandIdentityImg,
  digitalExperiences: digitalExperiencesImg,
  ferma: fermaImg,
  kova: kovaImg,
  neuroflow: neuroflowImg,
  nuvia: nuviaImg,
  uiUx: uiUxImg,
  vela: velaImg,
  visualDesign: visualDesignImg,
  zenith: zenithImg,
} as const;

export const CTA_ORBIT_MEDIA = {
  zenith: ctaZenithImg,
  neuroflow: ctaNeuroflowImg,
  valence: ctaValenceImg,
  ferma: ctaFermaImg,
  nova: ctaNovaImg,
  flowday: ctaFlowdayImg,
  aureo: ctaAureoImg,
  vela: ctaVelaImg,
  nuvia: ctaNuviaImg,
  kova: ctaKovaImg,
} as const;

export const DRIBBBLE_MEDIA = {
  neuroflowCover: SHOT_ASSETS.neuroflow.cover,
  neuroflowGallery: SHOT_ASSETS.neuroflow.slides,
  flowdayCover: SHOT_ASSETS.flowday.cover,
  flowdayGallery: SHOT_ASSETS.flowday.slides,
  fermaCover: SHOT_ASSETS.ferma.cover,
  fermaGallery: SHOT_ASSETS.ferma.slides,
  valenceCover: SHOT_ASSETS.valence.cover,
  valenceGallery: SHOT_ASSETS.valence.slides,
  zenithCover: SHOT_ASSETS.zenith.cover,
  zenithGallery: SHOT_ASSETS.zenith.slides,
  novaCover: SHOT_ASSETS.nova.cover,
  novaGallery: SHOT_ASSETS.nova.slides,
  velaCover: SHOT_ASSETS.vela.cover,
  velaGallery: SHOT_ASSETS.vela.slides,
  aureoCover: SHOT_ASSETS.aureo.cover,
  aureoGallery: SHOT_ASSETS.aureo.slides,
  crunchCover: SHOT_ASSETS.crunch.cover,
  crunchGallery: SHOT_ASSETS.crunch.slides,
  vujaCover: SHOT_ASSETS.vuja.cover,
  vujaGallery: SHOT_ASSETS.vuja.slides,
  frameCover: SHOT_ASSETS.frame.cover,
  frameGallery: SHOT_ASSETS.frame.slides,
  mochiCover: SHOT_ASSETS.mochi.cover,
  mochiGallery: SHOT_ASSETS.mochi.slides,
  vaultCover: SHOT_ASSETS.vault.cover,
  vaultGallery: SHOT_ASSETS.vault.slides,
  morrowCover: SHOT_ASSETS.morrow.cover,
  morrowGallery: SHOT_ASSETS.morrow.slides,
} as const;

export const LEGACY_IMAGE_MAP: Record<string, string> = {
  "https://cdn.phototourl.com/member/2026-09-03-b587dc9a-01ba-44da-b4be-c10b20fe3aa2.png":
    visualDesignImg,
  "https://cdn.phototourl.com/free/2026-09-03-7d3756e2-5b59-450b-89a8-78efc7776186.png":
    brandIdentityImg,
  "https://cdn.phototourl.com/member/2026-09-03-bbeb7890-fa8b-449e-aa0d-3e98928618da.png":
    brandIdentityImg,
  "https://cdn.phototourl.com/free/2026-09-03-cbec37ce-4f27-4c0e-89c7-6d247ef929e4.png":
    uiUxImg,
  "https://cdn.phototourl.com/member/2026-09-03-c63316cc-ee80-4aa8-ae03-914d59006050.png":
    uiUxImg,
  "https://cdn.phototourl.com/free/2026-09-03-4e87cc36-8d21-40e6-8489-f489bd9134f5.png":
    digitalExperiencesImg,
  "https://cdn.phototourl.com/member/2026-09-03-585d5d48-77c1-4945-a7f0-96e4da8e2082.png":
    digitalExperiencesImg,
  "https://cdn.phototourl.com/member/2026-09-03-de332adf-6e6e-487c-9fb1-f379e3d48940.png":
    neuroflowImg,
  "https://cdn.phototourl.com/free/2026-09-03-37450fe7-302c-4576-9ed9-17d8bdad693e.png":
    digitalExperiencesImg,
  "https://cdn.phototourl.com/free/2026-09-03-70351bdd-0042-4b38-bbec-7c4f7e729db1.png":
    zenithImg,
  "https://cdn.phototourl.com/member/2026-09-03-800000a0-06cc-471c-a4ba-d670f89f9eec.png":
    zenithImg,
  "https://cdn.phototourl.com/free/2026-09-03-f64f237b-e808-47fa-9fd2-771e528faf20.png":
    brandIdentityImg,
  "https://cdn.phototourl.com/free/2026-09-03-7dfaa81a-ad5e-46fb-ba9c-4975ec17e0ff.png":
    uiUxImg,
  "https://cdn.phototourl.com/free/2026-09-03-40661ea7-75d3-4b51-ab97-2cb7a1810baf.png":
    fermaImg,
  "https://cdn.phototourl.com/member/2026-09-03-5e620946-34df-4ba1-aa58-51fe91efbac5.png":
    fermaImg,
  "https://cdn.phototourl.com/member/2026-09-03-e2c6c689-b787-4e6e-93fd-a60e23c53cba.png":
    velaImg,
  "https://cdn.phototourl.com/member/2026-09-03-312c7957-2865-42eb-8daf-875553f80a9e.png":
    aureoImg,
  "https://cdn.phototourl.com/member/2026-09-03-b0daee8b-5755-46a6-8ba3-23666ed7bce8.png":
    kovaImg,
  "https://cdn.phototourl.com/member/2026-09-03-67b329b7-6d6e-4333-8969-8c8058b92d8e.png":
    nuviaImg,
};

export const PROJECT_FALLBACK_IMAGES: Record<string, string> = {
  "visual design": visualDesignImg,
  "ui / ux": uiUxImg,
  "brand identity": brandIdentityImg,
  "digital experiences": digitalExperiencesImg,
  neuroflow: DRIBBBLE_MEDIA.neuroflowCover,
  flowday: DRIBBBLE_MEDIA.flowdayCover,
  ferma: DRIBBBLE_MEDIA.fermaCover,
  "ferma kombucha drink": DRIBBBLE_MEDIA.fermaCover,
  "valence fashion": DRIBBBLE_MEDIA.valenceCover,
  valence: DRIBBBLE_MEDIA.valenceCover,
  zenith: DRIBBBLE_MEDIA.zenithCover,
  "zenith drink": DRIBBBLE_MEDIA.zenithCover,
  nova: DRIBBBLE_MEDIA.novaCover,
  vela: DRIBBBLE_MEDIA.velaCover,
  aureo: DRIBBBLE_MEDIA.aureoCover,
  "crunch club": DRIBBBLE_MEDIA.crunchCover,
  vuja: DRIBBBLE_MEDIA.vujaCover,
  frame: DRIBBBLE_MEDIA.frameCover,
  mochi: DRIBBBLE_MEDIA.mochiCover,
  vault: DRIBBBLE_MEDIA.vaultCover,
  morrow: DRIBBBLE_MEDIA.morrowCover,
  kova: kovaImg,
  nuvia: nuviaImg,
};

export const PRELOADER_FALLBACK_IMAGES = [
  preloader1Img,
  preloader2Img,
  preloader3Img,
  preloader4Img,
  preloader5Img,
  preloader6Img,
  preloader7Img,
  preloader8Img,
];

export function getFallbackImage(title?: string): string {
  if (!title) return DRIBBBLE_MEDIA.neuroflowCover;
  const normalized = title.trim().toLowerCase();
  for (const [key, value] of Object.entries(PROJECT_FALLBACK_IMAGES)) {
    if (normalized.includes(key) || key.includes(normalized)) {
      return value;
    }
  }
  return DRIBBBLE_MEDIA.neuroflowCover;
}

export function resolveImageUrl(
  url?: string,
  width = 640,
  quality = 75,
  fallbackTitle?: string,
): string {
  const trimmed = typeof url === "string" ? url.trim() : "";
  if (trimmed && LEGACY_IMAGE_MAP[trimmed]) {
    return LEGACY_IMAGE_MAP[trimmed];
  }
  if (trimmed.startsWith("/") || trimmed.startsWith("./") || trimmed.startsWith("data:")) {
    return trimmed;
  }
  if (fallbackTitle && (!trimmed || trimmed.includes("phototourl.com"))) {
    return getFallbackImage(fallbackTitle);
  }
  if (!trimmed) return "";
  if (trimmed.includes("images.unsplash.com")) {
    try {
      const parsed = new URL(trimmed);
      parsed.searchParams.set("auto", "format");
      parsed.searchParams.set("fm", "webp");
      parsed.searchParams.set("fit", "crop");
      parsed.searchParams.set("w", String(width));
      parsed.searchParams.set("q", String(quality));
      return parsed.toString();
    } catch {
      return trimmed;
    }
  }
  return trimmed;
}

export function getResponsiveSrcSet(
  url?: string,
  widths = [360, 640, 960],
  quality = 75,
  fallbackTitle?: string,
): string {
  if (!url || typeof url !== "string" || !url.includes("images.unsplash.com")) {
    return "";
  }
  return widths
    .map((w) => `${resolveImageUrl(url, w, quality, fallbackTitle)} ${w}w`)
    .join(", ");
}

export const SELECTED_WORK_FALLBACKS = [
  DRIBBBLE_MEDIA.neuroflowCover,
  DRIBBBLE_MEDIA.flowdayCover,
  DRIBBBLE_MEDIA.fermaCover,
  DRIBBBLE_MEDIA.valenceCover,
  DRIBBBLE_MEDIA.zenithCover,
  DRIBBBLE_MEDIA.novaCover,
  DRIBBBLE_MEDIA.velaCover,
  DRIBBBLE_MEDIA.aureoCover,
] as const;

type CuratedShotKey = keyof typeof SHOT_ASSETS;

function resolveCuratedShotKey(title: string): CuratedShotKey | null {
  const lower = (title || "").trim().toLowerCase();
  if (lower.includes("neuroflow")) return "neuroflow";
  if (lower.includes("flowday")) return "flowday";
  if (lower.includes("ferma")) return "ferma";
  if (lower.includes("valence")) return "valence";
  if (lower.includes("zenith")) return "zenith";
  if (lower.includes("nova")) return "nova";
  if (lower.includes("vela")) return "vela";
  if (lower.includes("aureo")) return "aureo";
  if (lower.includes("crunch")) return "crunch";
  if (lower.includes("vuja")) return "vuja";
  if (lower.includes("frame")) return "frame";
  if (lower.includes("mochi")) return "mochi";
  if (lower.includes("vault")) return "vault";
  if (lower.includes("morrow")) return "morrow";
  return null;
}

export function getSelectedWorkImage(title: string, idx = 0): string {
  const key = resolveCuratedShotKey(title);
  if (key) {
    return SHOT_ASSETS[key].cover;
  }
  return SELECTED_WORK_FALLBACKS[idx % SELECTED_WORK_FALLBACKS.length];
}

export function getProjectGalleryImages(
  project: Pick<Project, "title" | "galleryImages">,
  idx = 0,
): string[] {
  const key = resolveCuratedShotKey(project.title);
  if (key) {
    return [...SHOT_ASSETS[key].slides];
  }

  const primary = getSelectedWorkImage(project.title, idx);
  const custom = Array.isArray(project.galleryImages)
    ? project.galleryImages
        .map((url) => resolveImageUrl(url, 1400, 86, project.title))
        .filter((url) => url && !url.includes("images.unsplash.com"))
    : [];

  return Array.from(new Set([primary, ...custom]));
}
