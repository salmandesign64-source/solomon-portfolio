import { getApp, getApps, initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  getFirestore,
  initializeFirestore,
  limit,
  onSnapshot,
  query,
  setDoc,
  writeBatch,
  type Firestore,
  type Unsubscribe,
} from "firebase/firestore";
import { getDownloadURL, getStorage, ref, uploadBytesResumable } from "firebase/storage";
import { useEffect, useMemo, useState } from "react";
import {
  DEFAULT_ABOUT,
  DEFAULT_APPROACH,
  DEFAULT_CAPABILITIES,
  DEFAULT_CTA,
  DEFAULT_HERO,
  DEFAULT_PORTFOLIO_SECTION,
  DEFAULT_PRELOADER,
  DEFAULT_PROJECTS,
  DEFAULT_SETTINGS,
  normalizeOrbitItems,
  resolveSocialUrl,
  SOCIAL_URLS,
} from "@/data/defaults";
import { ASSETS } from "@/lib/assets";
import { LEGACY_IMAGE_MAP, PROJECT_FALLBACK_IMAGES } from "@/lib/assets";
import type {
  AboutContent,
  ApproachContent,
  CapabilitiesContent,
  CTAContent,
  HeroContent,
  InquiryPayload,
  PortfolioSectionContent,
  PreloaderContent,
  Project,
  SiteSettings,
} from "@/types/portfolio";

const firebaseConfig = {
  projectId: "vast-silo-mxctm",
  appId: "1:672363890374:web:4de2e72e57690498c179c7",
  apiKey: "AIzaSyBWPydEdGYcUHscUuknDjbqd6KEJ4m7jSY",
  authDomain: "vast-silo-mxctm.firebaseapp.com",
  firestoreDatabaseId: "ai-studio-remixseniorvisua-46f34f02-34f0-4fdf-b2fd-2c780e3b9b02",
  storageBucket: "vast-silo-mxctm.firebasestorage.app",
  messagingSenderId: "672363890374",
  measurementId: "",
  oAuthClientId: "672363890374-19fil97glsoa7d2ep65m78a4fo8lmu92.apps.googleusercontent.com",
  recaptchaSiteKey: "",
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(app);

const databaseId = firebaseConfig.firestoreDatabaseId || undefined;
let firestoreInstance: Firestore;
try {
  firestoreInstance = databaseId
    ? initializeFirestore(app, { experimentalForceLongPolling: true }, databaseId)
    : initializeFirestore(app, { experimentalForceLongPolling: true });
} catch {
  firestoreInstance = databaseId ? getFirestore(app, databaseId) : getFirestore(app);
}

export const db = firestoreInstance;
export const storage = getStorage(app);

function stripUndefined<T extends Record<string, unknown>>(obj: T): Partial<T> {
  const result: Partial<T> = {};
  for (const [key, value] of Object.entries(obj)) {
    if (value !== undefined) {
      (result as Record<string, unknown>)[key] = value;
    }
  }
  return result;
}

function handleFirestoreError(err: unknown, operationType: string, path: string): never {
  const payload = {
    error: err instanceof Error ? err.message : String(err),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
    },
    operationType,
    path,
  };
  console.error("Firestore Error:", JSON.stringify(payload));
  throw new Error(payload.error);
}

export function uploadAssetFile(
  file: File,
  folder: string,
  onProgress?: (info: {
    percent: number;
    bytesTransferred: number;
    totalBytes: number;
    state: string;
  }) => void,
): Promise<string> {
  return new Promise(async (resolve, reject) => {
    const user = auth.currentUser;
    if (!user) {
      reject(new Error("Authentication required: Admin is not signed in. Please sign in to /admin first."));
      return;
    }
    try {
      onProgress?.({ percent: 0, bytesTransferred: 0, totalBytes: file.size, state: "preparing" });
      await user.getIdToken();
      const safeName = file.name.replace(/[^a-zA-Z0-9.-]/g, "_");
      const storageRef = ref(storage, `${folder}/${Date.now()}_${safeName}`);
      const task = uploadBytesResumable(storageRef, file, {
        contentType: file.type || "application/octet-stream",
        customMetadata: {
          uploadedBy: user.uid,
          uploadedAt: new Date().toISOString(),
          originalName: file.name,
        },
      });

      task.on(
        "state_changed",
        (snapshot) => {
          const total = snapshot.totalBytes || file.size;
          const pct = total > 0 ? Math.round((snapshot.bytesTransferred / total) * 100) : 0;
          onProgress?.({
            percent: Math.min(pct, 99),
            bytesTransferred: snapshot.bytesTransferred,
            totalBytes: total,
            state: "uploading",
          });
        },
        (error) => {
          reject(new Error(error?.message || "Firebase Storage upload failed."));
        },
        async () => {
          try {
            onProgress?.({
              percent: 100,
              bytesTransferred: file.size,
              totalBytes: file.size,
              state: "complete",
            });
            const downloadUrl = await getDownloadURL(task.snapshot.ref);
            resolve(downloadUrl);
          } catch (err) {
            reject(err);
          }
        },
      );
    } catch (err) {
      reject(err);
    }
  });
}

export async function saveHeroContent(data: Partial<HeroContent>) {
  try {
    await setDoc(
      doc(db, "site_content", "homepage"),
      stripUndefined({ ...data, updatedAt: new Date().toISOString() }),
      { merge: true },
    );
  } catch (err) {
    handleFirestoreError(err, "write", "site_content/homepage");
  }
}

export async function saveAboutContent(data: Partial<AboutContent>) {
  try {
    await setDoc(
      doc(db, "site_content", "about"),
      stripUndefined({ ...data, updatedAt: new Date().toISOString() }),
      { merge: true },
    );
  } catch (err) {
    handleFirestoreError(err, "write", "site_content/about");
  }
}

export async function saveSiteSettings(data: Partial<SiteSettings>) {
  try {
    await setDoc(
      doc(db, "settings", "site"),
      stripUndefined({ ...data, updatedAt: new Date().toISOString() }),
      { merge: true },
    );
  } catch (err) {
    handleFirestoreError(err, "write", "settings/site");
  }
}

export async function saveCapabilitiesContent(data: Partial<CapabilitiesContent>) {
  try {
    await setDoc(
      doc(db, "site_content", "capabilities"),
      { ...data, updatedAt: new Date().toISOString() },
      { merge: true },
    );
  } catch (err) {
    handleFirestoreError(err, "write", "site_content/capabilities");
  }
}

export async function saveApproachContent(data: Partial<ApproachContent>) {
  try {
    await setDoc(
      doc(db, "site_content", "approach"),
      { ...data, updatedAt: new Date().toISOString() },
      { merge: true },
    );
  } catch (err) {
    handleFirestoreError(err, "write", "site_content/approach");
  }
}

export async function saveCTAContent(data: Partial<CTAContent>) {
  try {
    await setDoc(
      doc(db, "site_content", "cta"),
      { ...data, updatedAt: new Date().toISOString() },
      { merge: true },
    );
  } catch (err) {
    handleFirestoreError(err, "write", "site_content/cta");
  }
}

export async function savePreloaderContent(data: Partial<PreloaderContent>) {
  try {
    await setDoc(
      doc(db, "site_content", "preloader"),
      stripUndefined({ ...data, updatedAt: new Date().toISOString() }),
      { merge: true },
    );
  } catch (err) {
    handleFirestoreError(err, "write", "site_content/preloader");
  }
}

export async function savePortfolioSectionContent(data: Partial<PortfolioSectionContent>) {
  try {
    await setDoc(
      doc(db, "site_content", "portfolio"),
      stripUndefined({ ...data, updatedAt: new Date().toISOString() }),
      { merge: true },
    );
  } catch (err) {
    handleFirestoreError(err, "write", "site_content/portfolio");
  }
}

export async function saveProject(project: Partial<Project> & { title: string }): Promise<string> {
  const id = project.id || `project-${Date.now()}`;
  try {
    const payload = stripUndefined({
      ...project,
      id,
      orderIndex: typeof project.orderIndex === "number" ? project.orderIndex : 0,
      isPublished: project.isPublished !== false,
      featuredOnLanding: !!project.featuredOnLanding,
      updatedAt: new Date().toISOString(),
      createdAt: project.createdAt || new Date().toISOString(),
    });
    await setDoc(doc(db, "projects", id), payload, { merge: true });
    return id;
  } catch (err) {
    handleFirestoreError(err, "write", `projects/${id}`);
  }
}

export async function deleteProject(id: string) {
  try {
    await deleteDoc(doc(db, "projects", id));
  } catch (err) {
    handleFirestoreError(err, "delete", `projects/${id}`);
  }
}

export async function reorderProjects(items: Array<{ id: string; orderIndex: number }>) {
  try {
    const batch = writeBatch(db);
    items.forEach(({ id, orderIndex }) => {
      batch.update(doc(db, "projects", id), {
        orderIndex,
        updatedAt: new Date().toISOString(),
      });
    });
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, "write", "projects");
  }
}

export async function toggleLandingProject(
  id: string,
  featuredOnLanding: boolean,
  landingOrderIndex?: number,
  extra?: Partial<Project>,
) {
  try {
    await setDoc(
      doc(db, "projects", id),
      stripUndefined({
        ...(extra || {}),
        id,
        featuredOnLanding,
        ...(landingOrderIndex !== undefined ? { landingOrderIndex } : {}),
        updatedAt: new Date().toISOString(),
      }),
      { merge: true },
    );
  } catch (err) {
    handleFirestoreError(err, "write", `projects/${id}`);
  }
}

export async function reorderLandingProjects(
  items: Array<{ id: string; landingOrderIndex: number }>,
) {
  try {
    const batch = writeBatch(db);
    items.forEach(({ id, landingOrderIndex }) => {
      batch.set(
        doc(db, "projects", id),
        {
          id,
          featuredOnLanding: true,
          landingOrderIndex,
          updatedAt: new Date().toISOString(),
        },
        { merge: true },
      );
    });
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, "write", "projects");
  }
}

export async function submitInquiry(payload: InquiryPayload): Promise<string> {
  const id = `inquiry-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
  try {
    await setDoc(doc(db, "inquiries", id), {
      ...payload,
      id,
      status: "new",
      createdAt: new Date().toISOString(),
    });
    return id;
  } catch (err) {
    console.warn("Could not write inquiry to Firestore (will proceed with email dispatch):", err);
    return id;
  }
}

const LEGACY_HERO_PATHS = [
  "/assets/hero-video.mp4",
  "/assets/hero-video-mobile.mp4",
  "/assets/hero-poster.webp",
  "/assets/hero-poster-mobile.webp",
];

function isLegacyHeroPath(url?: string): boolean {
  if (!url) return false;
  const lower = url.trim().toLowerCase();
  return LEGACY_HERO_PATHS.some((p) => lower.includes(p));
}

const CACHE_KEY = "solomon_site_cache_v11";

function isStaleShotAssetUrl(url?: string): boolean {
  if (!url) return true;
  const trimmed = url.trim();
  if (!trimmed) return true;
  return (
    trimmed.includes("images.unsplash.com") ||
    trimmed.includes("phototourl.com") ||
    trimmed.includes("/work-") ||
    trimmed.includes("preloader-") ||
    /\/dribbble\/[a-z-]+-(?:cover|\d+)\.webp/i.test(trimmed) ||
    trimmed.includes("27749106") ||
    trimmed.includes("27714627")
  );
}

function mergeWithDribbbleProjects(remoteList: Project[]): Project[] {
  const byKey = new Map<string, Project>();
  DEFAULT_PROJECTS.forEach((def) => {
    byKey.set(def.slug.toLowerCase(), def);
    byKey.set(def.title.trim().toLowerCase(), def);
  });

  const merged: Project[] = [];
  const seenKeys = new Set<string>();

  remoteList.forEach((item) => {
    const slugKey = (item.slug || "").trim().toLowerCase();
    const titleKey = (item.title || "").trim().toLowerCase();
    const def = byKey.get(slugKey) || byKey.get(titleKey);
    const hasStaleThumb = isStaleShotAssetUrl(item.thumbnailUrl);
    const hasStaleHero = isStaleShotAssetUrl(item.heroImageUrl);
    const hasStaleGallery =
      !Array.isArray(item.galleryImages) ||
      item.galleryImages.length === 0 ||
      item.galleryImages.some((g) => isStaleShotAssetUrl(g));
    const isStaleShotUrl =
      !item.projectUrl ||
      item.projectUrl === "https://dribbble.com" ||
      item.projectUrl === "https://dribbble.com/salmandesign64" ||
      item.projectUrl.includes("27749106") ||
      item.projectUrl.includes("27714627");

    const hydrated: Project = def
      ? {
          ...def,
          ...item,
          category: def.category,
          description: def.description,
          shortDescription: def.shortDescription || def.description,
          projectUrl: isStaleShotUrl ? def.projectUrl : item.projectUrl,
          externalUrl: isStaleShotUrl ? def.projectUrl : item.externalUrl,
          thumbnailUrl: hasStaleThumb ? def.thumbnailUrl : item.thumbnailUrl,
          heroImageUrl: hasStaleHero ? def.heroImageUrl : item.heroImageUrl,
          galleryImages: hasStaleGallery ? def.galleryImages : item.galleryImages,
        }
      : item;

    merged.push(hydrated);
    if (slugKey) seenKeys.add(slugKey);
    if (titleKey) seenKeys.add(titleKey);
  });

  DEFAULT_PROJECTS.forEach((def) => {
    if (!seenKeys.has(def.slug.toLowerCase()) && !seenKeys.has(def.title.trim().toLowerCase())) {
      merged.push(def);
    }
  });

  merged.sort((a, b) => (a.orderIndex ?? 99) - (b.orderIndex ?? 99));
  return merged;
}

interface SiteCache {
  hero?: HeroContent;
  preloader?: PreloaderContent;
  about?: AboutContent;
  settings?: SiteSettings;
  projects?: Project[];
  capabilities?: CapabilitiesContent;
  portfolioSection?: PortfolioSectionContent;
  approach?: ApproachContent;
  cta?: CTAContent;
}

function readCache(): SiteCache {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (raw) return JSON.parse(raw) as SiteCache;
  } catch {
    // ignore storage errors
  }
  return {};
}

function writeCache(patch: Partial<SiteCache>) {
  if (typeof window === "undefined") return;
  try {
    const current = readCache();
    localStorage.setItem(CACHE_KEY, JSON.stringify({ ...current, ...patch }));
  } catch {
    // ignore storage errors
  }
}

export function useSiteData() {
  const initialCache = useMemo(() => readCache(), []);

  const [hero, setHero] = useState<HeroContent>(() =>
    initialCache.hero
      ? {
          ...initialCache.hero,
          dribbbleUrl: resolveSocialUrl(initialCache.hero.dribbbleUrl, SOCIAL_URLS.dribbble),
          behanceUrl: resolveSocialUrl(initialCache.hero.behanceUrl, SOCIAL_URLS.behance),
          linkedinUrl: resolveSocialUrl(initialCache.hero.linkedinUrl, SOCIAL_URLS.linkedin),
          contraUrl: resolveSocialUrl(initialCache.hero.contraUrl, SOCIAL_URLS.contra),
        }
      : DEFAULT_HERO,
  );
  const [preloader, setPreloader] = useState<PreloaderContent>(
    () => initialCache.preloader || DEFAULT_PRELOADER,
  );
  const [about, setAbout] = useState<AboutContent>(() => initialCache.about || DEFAULT_ABOUT);
  const [settings, setSettings] = useState<SiteSettings>(() =>
    initialCache.settings
      ? {
          ...initialCache.settings,
          behanceUrl: resolveSocialUrl(initialCache.settings.behanceUrl, SOCIAL_URLS.behance),
          dribbbleUrl: resolveSocialUrl(initialCache.settings.dribbbleUrl, SOCIAL_URLS.dribbble),
          linkedinUrl: resolveSocialUrl(initialCache.settings.linkedinUrl, SOCIAL_URLS.linkedin),
          contraUrl: resolveSocialUrl(initialCache.settings.contraUrl, SOCIAL_URLS.contra),
        }
      : DEFAULT_SETTINGS,
  );
  const [projects, setProjects] = useState<Project[]>(() =>
    initialCache.projects?.length ? mergeWithDribbbleProjects(initialCache.projects) : DEFAULT_PROJECTS,
  );
  const [capabilities, setCapabilities] = useState<CapabilitiesContent>(
    () => initialCache.capabilities || DEFAULT_CAPABILITIES,
  );
  const [portfolioSection, setPortfolioSection] = useState<PortfolioSectionContent>(
    () => initialCache.portfolioSection || DEFAULT_PORTFOLIO_SECTION,
  );
  const [approach, setApproach] = useState<ApproachContent>(
    () => initialCache.approach || DEFAULT_APPROACH,
  );
  const [cta, setCta] = useState<CTAContent>(() =>
    initialCache.cta
      ? { ...initialCache.cta, orbitItems: normalizeOrbitItems(initialCache.cta.orbitItems) }
      : DEFAULT_CTA,
  );
  const [isLoaded, setIsLoaded] = useState<boolean>(() => !!initialCache.projects?.length);

  useEffect(() => {
    const unsubs: Array<Unsubscribe | null> = [];

    try {
      // Warm check
      getDoc(doc(db, "site_content", "homepage")).catch(() => {});

      unsubs.push(
        onSnapshot(
          doc(db, "site_content", "homepage"),
          (snap) => {
            if (!snap.exists()) return;
            const d = snap.data() as Partial<HeroContent>;
            setHero((prev) => {
              const next: HeroContent = {
                ...prev,
                ...d,
                heroImageUrl:
                  d.heroImageUrl !== undefined
                    ? isLegacyHeroPath(d.heroImageUrl)
                      ? ""
                      : d.heroImageUrl
                    : isLegacyHeroPath(prev.heroImageUrl)
                      ? ""
                      : prev.heroImageUrl,
                heroVideoUrl:
                  d.heroVideoUrl !== undefined
                    ? isLegacyHeroPath(d.heroVideoUrl)
                      ? ""
                      : d.heroVideoUrl
                    : isLegacyHeroPath(prev.heroVideoUrl)
                      ? ""
                      : prev.heroVideoUrl,
                dribbbleUrl: resolveSocialUrl(d.dribbbleUrl ?? prev.dribbbleUrl, SOCIAL_URLS.dribbble),
                behanceUrl: resolveSocialUrl(d.behanceUrl ?? prev.behanceUrl, SOCIAL_URLS.behance),
                linkedinUrl: resolveSocialUrl(d.linkedinUrl ?? prev.linkedinUrl, SOCIAL_URLS.linkedin),
                contraUrl: resolveSocialUrl(d.contraUrl ?? prev.contraUrl, SOCIAL_URLS.contra),
              };
              writeCache({ hero: next });
              return next;
            });
          },
          (err) => console.warn("Firestore hero listener notice (fallback active):", err.message),
        ),
      );

      unsubs.push(
        onSnapshot(
          doc(db, "site_content", "preloader"),
          (snap) => {
            if (!snap.exists()) return;
            const d = snap.data() as Partial<PreloaderContent>;
            setPreloader((prev) => {
              const next: PreloaderContent = {
                ...prev,
                ...d,
                enabled: d.enabled !== undefined ? !!d.enabled : prev.enabled,
                usePortfolioImages:
                  d.usePortfolioImages !== undefined
                    ? !!d.usePortfolioImages
                    : prev.usePortfolioImages,
                images: Array.isArray(d.images) ? d.images : prev.images,
              };
              writeCache({ preloader: next });
              return next;
            });
          },
          (err) =>
            console.warn("Firestore preloader listener notice (fallback active):", err.message),
        ),
      );

      unsubs.push(
        onSnapshot(
          doc(db, "site_content", "about"),
          (snap) => {
            if (!snap.exists()) return;
            const d = snap.data() as Partial<AboutContent>;
            setAbout((prev) => {
              const bg =
                d.backgroundColor !== undefined
                  ? d.backgroundColor.trim().toLowerCase() === "#f7f7f7"
                    ? "#ffffff"
                    : d.backgroundColor
                  : prev.backgroundColor;
              const next: AboutContent = {
                ...prev,
                ...d,
                showDisciplines:
                  d.showDisciplines !== undefined ? !!d.showDisciplines : prev.showDisciplines,
                disciplines: Array.isArray(d.disciplines) ? d.disciplines : prev.disciplines,
                stats: Array.isArray(d.stats) && d.stats.length > 0 ? d.stats : prev.stats,
                backgroundColor: bg,
              };
              writeCache({ about: next });
              return next;
            });
          },
          (err) => console.warn("Firestore about listener notice (fallback active):", err.message),
        ),
      );

      unsubs.push(
        onSnapshot(
          doc(db, "settings", "site"),
          (snap) => {
            if (!snap.exists()) return;
            const d = snap.data() as Partial<SiteSettings>;
            setSettings((prev) => {
              const next: SiteSettings = {
                ...prev,
                ...d,
                designerTitle:
                  typeof d.designerTitle === "string" && d.designerTitle.trim()
                    ? d.designerTitle.trim()
                    : prev.designerTitle,
                behanceUrl: resolveSocialUrl(d.behanceUrl ?? prev.behanceUrl, SOCIAL_URLS.behance),
                dribbbleUrl: resolveSocialUrl(d.dribbbleUrl ?? prev.dribbbleUrl, SOCIAL_URLS.dribbble),
                linkedinUrl: resolveSocialUrl(d.linkedinUrl ?? prev.linkedinUrl, SOCIAL_URLS.linkedin),
                contraUrl: resolveSocialUrl(d.contraUrl ?? prev.contraUrl, SOCIAL_URLS.contra),
                socialLinks:
                  Array.isArray(d.socialLinks) && d.socialLinks.length > 0
                    ? d.socialLinks.map((link) => {
                        const key = link.name.trim().toLowerCase();
                        const fb = SOCIAL_URLS[key as keyof typeof SOCIAL_URLS];
                        return fb ? { ...link, url: resolveSocialUrl(link.url, fb) } : link;
                      })
                    : prev.socialLinks,
                showLandingPortfolio:
                  d.showLandingPortfolio !== undefined ? !!d.showLandingPortfolio : false,
              };
              writeCache({ settings: next });
              return next;
            });
          },
          (err) =>
            console.warn("Firestore settings listener notice (fallback active):", err.message),
        ),
      );

      unsubs.push(
        onSnapshot(
          doc(db, "site_content", "capabilities"),
          (snap) => {
            if (!snap.exists()) return;
            const d = snap.data() as Partial<CapabilitiesContent>;
            setCapabilities((prev) => {
              const rawItems =
                Array.isArray(d.items) && d.items.length > 0 ? d.items : prev.items;
              const items = rawItems.map((item) => {
                let image = item.image;
                if (image && LEGACY_IMAGE_MAP[image]) {
                  image = LEGACY_IMAGE_MAP[image];
                } else if (!image || image.includes("phototourl.com/free/")) {
                  const key = (item.title || "").trim().toLowerCase();
                  image = PROJECT_FALLBACK_IMAGES[key] || image;
                }
                return { ...item, image };
              });
              const next: CapabilitiesContent = { ...prev, ...d, items };
              writeCache({ capabilities: next });
              return next;
            });
          },
          (err) =>
            console.warn("Firestore capabilities listener notice (fallback active):", err.message),
        ),
      );

      unsubs.push(
        onSnapshot(
          doc(db, "site_content", "portfolio"),
          (snap) => {
            if (!snap.exists()) return;
            const d = snap.data() as Partial<PortfolioSectionContent>;
            setPortfolioSection((prev) => {
              const bg =
                d.backgroundColor !== undefined
                  ? d.backgroundColor.trim().toLowerCase() === "#f7f7f7"
                    ? "#ffffff"
                    : d.backgroundColor
                  : prev.backgroundColor;
              const next: PortfolioSectionContent = { ...prev, ...d, backgroundColor: bg };
              writeCache({ portfolioSection: next });
              return next;
            });
          },
          (err) =>
            console.warn("Firestore portfolio listener notice (fallback active):", err.message),
        ),
      );

      unsubs.push(
        onSnapshot(
          doc(db, "site_content", "approach"),
          (snap) => {
            if (!snap.exists()) return;
            const d = snap.data() as Partial<ApproachContent>;
            setApproach((prev) => {
              const rawSteps =
                Array.isArray(d.steps) && d.steps.length > 0 ? d.steps : prev.steps;
              const steps = rawSteps.map((step, idx) => {
                let image = step.image;
                if (image && LEGACY_IMAGE_MAP[image]) {
                  image = LEGACY_IMAGE_MAP[image];
                } else if (!image) {
                  image = DEFAULT_APPROACH.steps[idx]?.image || ASSETS.visualDesign;
                }
                return { ...step, image };
              });
              const bg =
                d.backgroundColor !== undefined &&
                ["#ffffff", "#f7f7f7", "#0a0a0a", "#050505", "#121212"].includes(
                  d.backgroundColor.trim().toLowerCase(),
                )
                  ? "#000000"
                  : d.backgroundColor ?? prev.backgroundColor;
              const next: ApproachContent = { ...prev, ...d, backgroundColor: bg, steps };
              writeCache({ approach: next });
              return next;
            });
          },
          (err) =>
            console.warn("Firestore approach listener notice (fallback active):", err.message),
        ),
      );

      unsubs.push(
        onSnapshot(
          doc(db, "site_content", "cta"),
          (snap) => {
            if (!snap.exists()) return;
            const d = snap.data() as Partial<CTAContent>;
            setCta((prev) => {
              const orbitItems = normalizeOrbitItems(d.orbitItems ?? prev.orbitItems);
              const bg =
                d.backgroundColor !== undefined &&
                ["#f7f7f7", "#f3f1ec", "#faf9f6"].includes(d.backgroundColor.trim().toLowerCase())
                  ? "#ffffff"
                  : d.backgroundColor ?? prev.backgroundColor;
              const next: CTAContent = {
                ...prev,
                ...d,
                showOrbit: d.showOrbit !== undefined ? !!d.showOrbit : prev.showOrbit !== false,
                backgroundColor: bg,
                orbitItems,
              };
              writeCache({ cta: next });
              return next;
            });
          },
          (err) => console.warn("Firestore cta listener notice (fallback active):", err.message),
        ),
      );

      unsubs.push(
        onSnapshot(
          collection(db, "projects"),
          (snap) => {
            if (snap.empty) {
              setProjects(DEFAULT_PROJECTS);
            } else {
              const list: Project[] = [];
              snap.forEach((docSnap) => {
                const d = docSnap.data() as Partial<Project>;
                const title = d.title || "Untitled Project";
                const slug =
                  d.slug ||
                  title
                    .toLowerCase()
                    .normalize("NFD")
                    .replace(/[\u0300-\u036f]/g, "")
                    .replace(/[^a-z0-9]+/g, "-")
                    .replace(/^-+|-+$/g, "");
                list.push({
                  id: docSnap.id,
                  title,
                  slug,
                  category: d.category || "Design",
                  year: d.year || "2025",
                  description: d.description || "",
                  shortDescription: d.shortDescription || d.description || "",
                  projectUrl: d.projectUrl || d.externalUrl || "https://dribbble.com",
                  externalUrl: d.externalUrl || d.projectUrl || "https://dribbble.com",
                  thumbnailUrl: d.thumbnailUrl || "",
                  heroImageUrl: d.heroImageUrl || "",
                  galleryImages: Array.isArray(d.galleryImages) ? d.galleryImages : [],
                  videos: Array.isArray(d.videos) ? d.videos : [],
                  orderIndex: typeof d.orderIndex === "number" ? d.orderIndex : list.length,
                  featuredOnLanding: d.featuredOnLanding !== undefined ? !!d.featuredOnLanding : false,
                  landingOrderIndex:
                    typeof d.landingOrderIndex === "number"
                      ? d.landingOrderIndex
                      : typeof d.orderIndex === "number"
                        ? d.orderIndex
                        : list.length,
                  isPublished: d.isPublished !== false,
                  createdAt: d.createdAt,
                  updatedAt: d.updatedAt,
                });
              });
              list.sort((a, b) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0));
              const enriched = mergeWithDribbbleProjects(list);
              setProjects(enriched);
              writeCache({ projects: enriched });
            }
            setIsLoaded(true);
          },
          (err) => {
            console.warn("Firestore projects listener notice (fallback active):", err.message);
            setIsLoaded(true);
          },
        ),
      );
    } catch (err) {
      console.warn("Failed to attach Firestore listeners, using static fallback:", err);
      setIsLoaded(true);
    }

    return () => {
      unsubs.forEach((u) => u?.());
    };
  }, []);

  const publishedProjects = useMemo(
    () =>
      projects.filter((project) => {
        if (!project.isPublished) return false;
        const lower = (project.title || "").trim().toLowerCase();
        return !(
          lower === "volrun" ||
          lower.includes("volrun") ||
          lower === "aurel" ||
          lower.includes("aurel")
        );
      }),
    [projects],
  );

  const landingProjects = useMemo(() => {
    const sortLanding = (list: Project[]) =>
      [...list].sort(
        (a, b) => (a.landingOrderIndex ?? a.orderIndex ?? 0) - (b.landingOrderIndex ?? b.orderIndex ?? 0),
      );
    const featured = sortLanding(publishedProjects.filter((p) => p.featuredOnLanding === true));
    const others = sortLanding(publishedProjects.filter((p) => p.featuredOnLanding !== true));
    const maxItems = Math.max(8, Math.min(12, portfolioSection.maxItems || 8));
    return featured.length >= maxItems
      ? featured.slice(0, maxItems)
      : [...featured, ...others].slice(0, maxItems);
  }, [publishedProjects, portfolioSection.maxItems]);

  return {
    hero,
    preloader,
    about,
    capabilities,
    portfolioSection,
    approach,
    cta,
    settings,
    projects,
    publishedProjects,
    landingProjects,
    isLoaded,
  };
}

export async function seedDefaultsIfEmpty() {
  try {
    const checks = [
      { col: "site_content", id: "homepage", data: DEFAULT_HERO },
      { col: "site_content", id: "about", data: DEFAULT_ABOUT },
      { col: "settings", id: "site", data: DEFAULT_SETTINGS },
      { col: "site_content", id: "capabilities", data: DEFAULT_CAPABILITIES },
      { col: "site_content", id: "cta", data: DEFAULT_CTA },
      { col: "site_content", id: "approach", data: DEFAULT_APPROACH },
      { col: "site_content", id: "preloader", data: DEFAULT_PRELOADER },
      { col: "site_content", id: "portfolio", data: DEFAULT_PORTFOLIO_SECTION },
    ];
    for (const item of checks) {
      const refDoc = doc(db, item.col, item.id);
      const snap = await getDoc(refDoc);
      if (!snap.exists()) {
        await setDoc(refDoc, { ...item.data, updatedAt: new Date().toISOString() });
      }
    }
    const existing = await getDocs(query(collection(db, "projects"), limit(1)));
    if (existing.empty) {
      const batch = writeBatch(db);
      const now = new Date().toISOString();
      DEFAULT_PROJECTS.forEach((project) => {
        batch.set(doc(db, "projects", project.id), { ...project, createdAt: now, updatedAt: now });
      });
      await batch.commit();
    }
  } catch (err) {
    console.warn("Initial seeding bypassed or restricted:", err);
  }
}
