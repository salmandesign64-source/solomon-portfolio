import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type User,
} from "firebase/auth";
import {
  AlertCircle,
  ArrowRight,
  Check,
  Key,
  Layers,
  LayoutDashboard,
  Lock,
  LogOut,
  Mail,
  Plus,
  Save,
  Settings,
  ShieldCheck,
  Sparkles,
  Trash2,
} from "lucide-react";
import React, { useEffect, useState } from "react";
import {
  auth,
  deleteProject,
  saveAboutContent,
  saveApproachContent,
  saveCapabilitiesContent,
  saveCTAContent,
  saveHeroContent,
  savePortfolioSectionContent,
  savePreloaderContent,
  saveProject,
  saveSiteSettings,
  seedDefaultsIfEmpty,
  useSiteData,
} from "@/lib/firebase";
import { navigateTo } from "@/lib/router";

type AdminTab =
  | "overview"
  | "hero"
  | "about"
  | "capabilities"
  | "portfolio"
  | "approach"
  | "cta"
  | "preloader"
  | "projects"
  | "settings";

function AdminLogin({ onSuccess }: { onSuccess: () => void }) {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    if (!email || !password) {
      setError("Please provide both email and password.");
      return;
    }
    setBusy(true);
    try {
      if (isRegister) {
        await createUserWithEmailAndPassword(auth, email, password);
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
      setBusy(false);
      onSuccess();
    } catch (err: unknown) {
      setBusy(false);
      const code = (err as { code?: string })?.code;
      if (
        code === "auth/user-not-found" ||
        code === "auth/wrong-password" ||
        code === "auth/invalid-credential"
      ) {
        setError(
          'Invalid email or password. If you are creating your first admin account, toggle "Create Admin Account".',
        );
      } else if (code === "auth/email-already-in-use") {
        setError("An account with this email already exists. Please sign in instead.");
      } else if (code === "auth/weak-password") {
        setError("Password must be at least 6 characters long.");
      } else {
        setError(
          err instanceof Error
            ? err.message
            : "Authentication failed. Please check your credentials.",
        );
      }
    }
  };

  const handleGoogleSignIn = async () => {
    setError(null);
    setNotice(null);
    setBusy(true);
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      setBusy(false);
      onSuccess();
    } catch (err: unknown) {
      setBusy(false);
      const code = (err as { code?: string })?.code;
      if (code !== "auth/popup-closed-by-user") {
        setError(err instanceof Error ? err.message : "Google authentication failed.");
      }
    }
  };

  const handleReset = async () => {
    if (!email) {
      setError("Please enter your email address to receive password reset instructions.");
      return;
    }
    setError(null);
    try {
      await sendPasswordResetEmail(auth, email);
      setNotice(`Password reset link sent to ${email}. Please check your inbox.`);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to send password reset email.");
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#FAF9F6] flex flex-col justify-center items-center p-6 sm:p-10 font-sans selection:bg-black selection:text-white">
      <div className="relative z-10 w-full max-w-md bg-white border border-[#E5E2DC] rounded-2xl shadow-xl p-8 sm:p-10 flex flex-col">
        <div className="flex flex-col items-center text-center mb-8">
          <div className="w-12 h-12 rounded-2xl bg-[#121212] text-white flex items-center justify-center mb-4 shadow-md">
            <Lock className="w-5 h-5 stroke-[2]" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[#121212] uppercase font-['Inter_Tight',sans-serif]">
            Solomon CMS
          </h1>
          <p className="text-xs text-[#777] mt-1.5 uppercase tracking-wider font-medium">
            Protected Admin Management Console
          </p>
        </div>

        {error && (
          <div className="mb-6 p-3.5 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-2.5 text-xs text-rose-800">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 mt-0.5" />
            <span>{error}</span>
          </div>
        )}
        {notice && (
          <div className="mb-6 p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl flex items-start gap-2.5 text-xs text-emerald-800">
            <ShieldCheck className="w-4 h-4 shrink-0 text-emerald-600 mt-0.5" />
            <span>{notice}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-[#444]">
              Admin Email
            </label>
            <div className="relative">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="salmandesign64@gmail.com"
                className="w-full pl-10 pr-4 py-3 bg-[#FAF9F6] border border-[#E0DCD5] rounded-xl text-sm text-[#111] placeholder:text-[#999] focus:outline-none focus:border-black focus:bg-white transition-colors"
              />
              <Mail className="w-4 h-4 text-[#888] absolute left-3.5 top-3.5 pointer-events-none" />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold uppercase tracking-wider text-[#444]">
                Password
              </label>
              {!isRegister && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="text-[11px] text-[#666] hover:text-black transition-colors"
                >
                  Forgot password?
                </button>
              )}
            </div>
            <div className="relative">
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full pl-10 pr-4 py-3 bg-[#FAF9F6] border border-[#E0DCD5] rounded-xl text-sm text-[#111] placeholder:text-[#999] focus:outline-none focus:border-black focus:bg-white transition-colors"
              />
              <Key className="w-4 h-4 text-[#888] absolute left-3.5 top-3.5 pointer-events-none" />
            </div>
          </div>

          <button
            type="submit"
            disabled={busy}
            className="w-full mt-2 py-3.5 px-4 bg-[#121212] hover:bg-black text-white text-xs sm:text-sm font-semibold rounded-xl flex items-center justify-center gap-2 transition-all shadow-md active:scale-98 disabled:opacity-50 cursor-pointer"
          >
            <span>
              {busy
                ? "Authenticating..."
                : isRegister
                  ? "Create Admin Account"
                  : "Sign In to CMS"}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-[#E5E2DC]" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-white px-3 text-[#999] font-mono text-[10px]">Or continue with</span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={busy}
          className="w-full py-3 px-4 bg-white border border-[#E0DCD5] hover:border-black/30 hover:bg-[#FAF9F6] text-xs font-semibold text-[#111] rounded-xl flex items-center justify-center gap-3 transition-colors shadow-2xs active:scale-98 cursor-pointer"
        >
          <span>Sign In with Google</span>
        </button>

        <div className="mt-6 text-center">
          <button
            type="button"
            onClick={() => setIsRegister(!isRegister)}
            className="text-xs text-[#666] hover:text-black transition-colors"
          >
            {isRegister
              ? "Already have an admin account? Sign In"
              : "Need to setup your initial admin account? Register"}
          </button>
        </div>

        <div className="mt-4 pt-4 border-t border-[#F0ECE5] text-center">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              navigateTo("/");
            }}
            className="text-xs uppercase tracking-wider font-semibold text-[#888] hover:text-black transition-colors inline-flex items-center gap-1"
          >
            <span>← Back to Public Website</span>
          </a>
        </div>
      </div>
    </div>
  );
}

export function AdminPage() {
  const [user, setUser] = useState<User | null>(() => auth.currentUser);
  const [authReady, setAuthReady] = useState(false);
  const [tab, setTab] = useState<AdminTab>("overview");
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const siteData = useSiteData();
  const [heroForm, setHeroForm] = useState(siteData.hero);
  const [aboutForm, setAboutForm] = useState(siteData.about);
  const [capForm, setCapForm] = useState(siteData.capabilities);
  const [portForm, setPortForm] = useState(siteData.portfolioSection);
  const [appForm, setAppForm] = useState(siteData.approach);
  const [ctaForm, setCtaForm] = useState(siteData.cta);
  const [preForm, setPreForm] = useState(siteData.preloader);
  const [settingsForm, setSettingsForm] = useState(siteData.settings);

  useEffect(() => {
    setHeroForm(siteData.hero);
    setAboutForm(siteData.about);
    setCapForm(siteData.capabilities);
    setPortForm(siteData.portfolioSection);
    setAppForm(siteData.approach);
    setCtaForm(siteData.cta);
    setPreForm(siteData.preloader);
    setSettingsForm(siteData.settings);
  }, [
    siteData.hero,
    siteData.about,
    siteData.capabilities,
    siteData.portfolioSection,
    siteData.approach,
    siteData.cta,
    siteData.preloader,
    siteData.settings,
  ]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthReady(true);
      if (u) seedDefaultsIfEmpty().catch(() => {});
    });
    return () => unsub();
  }, []);

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#FAF9F6] flex items-center justify-center text-sm text-[#666]">
        Checking admin session...
      </div>
    );
  }

  if (!user) {
    return <AdminLogin onSuccess={() => setUser(auth.currentUser)} />;
  }

  const runSave = async (label: string, fn: () => Promise<unknown>) => {
    setSaving(true);
    setStatusMsg(null);
    try {
      await fn();
      setStatusMsg(`${label} saved and synced.`);
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : "Save failed.");
    } finally {
      setSaving(false);
    }
  };

  const navItems: Array<{ id: AdminTab; label: string; icon: React.ReactNode }> = [
    { id: "overview", label: "Overview", icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: "hero", label: "Hero & Backdrop", icon: <Sparkles className="w-4 h-4" /> },
    { id: "about", label: "About & Bio", icon: <Layers className="w-4 h-4" /> },
    { id: "capabilities", label: "What I Do", icon: <Layers className="w-4 h-4" /> },
    { id: "portfolio", label: "Portfolio Section", icon: <Layers className="w-4 h-4" /> },
    { id: "projects", label: "All Projects", icon: <Layers className="w-4 h-4" /> },
    { id: "approach", label: "My Approach", icon: <Layers className="w-4 h-4" /> },
    { id: "cta", label: "CTA & Orbit", icon: <Layers className="w-4 h-4" /> },
    { id: "preloader", label: "Preloader Curtain", icon: <Layers className="w-4 h-4" /> },
    { id: "settings", label: "Settings & Footer", icon: <Settings className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#121212] flex flex-col md:flex-row font-sans">
      <aside className="w-full md:w-64 bg-white border-b md:border-b-0 md:border-r border-[#E5E2DC] p-5 flex flex-col gap-6 shrink-0">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm font-bold tracking-tight uppercase">Solomon CMS</div>
            <div className="text-[11px] text-[#777] truncate max-w-[160px]">{user.email}</div>
          </div>
          <button
            type="button"
            onClick={() => signOut(auth)}
            title="Sign out"
            className="p-2 rounded-lg hover:bg-black/5 text-[#555] cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>

        <nav className="flex md:flex-col gap-1 overflow-x-auto pb-2 md:pb-0">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                tab === item.id
                  ? "bg-[#121212] text-white"
                  : "text-[#555] hover:bg-black/5 hover:text-black"
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="mt-auto pt-4 border-t border-[#E5E2DC] hidden md:block">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              navigateTo("/");
            }}
            className="text-xs font-medium text-[#555] hover:text-black"
          >
            ← Live Public Site
          </a>
        </div>
      </aside>

      <main className="flex-1 p-6 sm:p-10 max-w-4xl">
        {statusMsg && (
          <div className="mb-6 px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
            <Check className="w-4 h-4" />
            <span>{statusMsg}</span>
          </div>
        )}

        {tab === "overview" && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold tracking-tight">CMS Overview</h2>
              <p className="text-sm text-[#666] mt-1">
                Edit live portfolio sections or manage projects stored in Firestore.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {navItems
                .filter((i) => i.id !== "overview")
                .map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTab(item.id)}
                    className="p-5 bg-white border border-[#E5E2DC] rounded-xl text-left hover:border-black/30 transition-colors cursor-pointer"
                  >
                    <div className="font-semibold text-sm">{item.label}</div>
                    <div className="text-xs text-[#777] mt-1">Edit {item.label.toLowerCase()}</div>
                  </button>
                ))}
            </div>
          </div>
        )}

        {tab === "hero" && (
          <div className="space-y-5 bg-white p-6 rounded-2xl border border-[#E5E2DC]">
            <h2 className="text-lg font-bold">Hero Section</h2>
            <div>
              <label className="block text-xs font-semibold uppercase mb-1.5">Headline</label>
              <textarea
                rows={3}
                value={heroForm.headline}
                onChange={(e) => setHeroForm({ ...heroForm, headline: e.target.value })}
                className="w-full px-4 py-3 bg-[#FAF9F6] border border-[#E0DCD5] rounded-xl text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase mb-1.5">Subheadline</label>
              <textarea
                rows={2}
                value={heroForm.subheadline}
                onChange={(e) => setHeroForm({ ...heroForm, subheadline: e.target.value })}
                className="w-full px-4 py-3 bg-[#FAF9F6] border border-[#E0DCD5] rounded-xl text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase mb-1.5">CTA Label</label>
                <input
                  value={heroForm.ctaText}
                  onChange={(e) => setHeroForm({ ...heroForm, ctaText: e.target.value })}
                  className="w-full px-4 py-2.5 bg-[#FAF9F6] border border-[#E0DCD5] rounded-xl text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase mb-1.5">CTA URL</label>
                <input
                  value={heroForm.ctaUrl}
                  onChange={(e) => setHeroForm({ ...heroForm, ctaUrl: e.target.value })}
                  className="w-full px-4 py-2.5 bg-[#FAF9F6] border border-[#E0DCD5] rounded-xl text-sm"
                />
              </div>
            </div>
            <button
              type="button"
              disabled={saving}
              onClick={() => runSave("Hero", () => saveHeroContent(heroForm))}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#121212] text-white text-xs font-semibold rounded-xl cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Save Hero</span>
            </button>
          </div>
        )}

        {tab === "about" && (
          <div className="space-y-5 bg-white p-6 rounded-2xl border border-[#E5E2DC]">
            <h2 className="text-lg font-bold">About & Bio</h2>
            <div>
              <label className="block text-xs font-semibold uppercase mb-1.5">Section Label</label>
              <input
                value={aboutForm.sectionLabel}
                onChange={(e) => setAboutForm({ ...aboutForm, sectionLabel: e.target.value })}
                className="w-full px-4 py-2.5 bg-[#FAF9F6] border border-[#E0DCD5] rounded-xl text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase mb-1.5">Heading</label>
              <textarea
                rows={2}
                value={aboutForm.heading}
                onChange={(e) => setAboutForm({ ...aboutForm, heading: e.target.value })}
                className="w-full px-4 py-3 bg-[#FAF9F6] border border-[#E0DCD5] rounded-xl text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase mb-1.5">Description</label>
              <textarea
                rows={4}
                value={aboutForm.description}
                onChange={(e) => setAboutForm({ ...aboutForm, description: e.target.value })}
                className="w-full px-4 py-3 bg-[#FAF9F6] border border-[#E0DCD5] rounded-xl text-sm"
              />
            </div>
            <button
              type="button"
              disabled={saving}
              onClick={() => runSave("About", () => saveAboutContent(aboutForm))}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#121212] text-white text-xs font-semibold rounded-xl cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Save About</span>
            </button>
          </div>
        )}

        {tab === "capabilities" && (
          <div className="space-y-5 bg-white p-6 rounded-2xl border border-[#E5E2DC]">
            <h2 className="text-lg font-bold">Capabilities (What I Do)</h2>
            <div>
              <label className="block text-xs font-semibold uppercase mb-1.5">Section Tag</label>
              <input
                value={capForm.sectionTag}
                onChange={(e) => setCapForm({ ...capForm, sectionTag: e.target.value })}
                className="w-full px-4 py-2.5 bg-[#FAF9F6] border border-[#E0DCD5] rounded-xl text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase mb-1.5">Subtitle</label>
              <textarea
                rows={2}
                value={capForm.sectionSubtitle}
                onChange={(e) => setCapForm({ ...capForm, sectionSubtitle: e.target.value })}
                className="w-full px-4 py-2.5 bg-[#FAF9F6] border border-[#E0DCD5] rounded-xl text-sm"
              />
            </div>
            <button
              type="button"
              disabled={saving}
              onClick={() => runSave("Capabilities", () => saveCapabilitiesContent(capForm))}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#121212] text-white text-xs font-semibold rounded-xl cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Save Capabilities</span>
            </button>
          </div>
        )}

        {tab === "portfolio" && (
          <div className="space-y-5 bg-white p-6 rounded-2xl border border-[#E5E2DC]">
            <h2 className="text-lg font-bold">Portfolio Section</h2>
            <div>
              <label className="block text-xs font-semibold uppercase mb-1.5">Section Title</label>
              <input
                value={portForm.sectionTitle}
                onChange={(e) => setPortForm({ ...portForm, sectionTitle: e.target.value })}
                className="w-full px-4 py-2.5 bg-[#FAF9F6] border border-[#E0DCD5] rounded-xl text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase mb-1.5">Max Items</label>
              <input
                type="number"
                min={8}
                max={12}
                value={portForm.maxItems}
                onChange={(e) =>
                  setPortForm({ ...portForm, maxItems: parseInt(e.target.value, 10) || 8 })
                }
                className="w-32 px-4 py-2.5 bg-[#FAF9F6] border border-[#E0DCD5] rounded-xl text-sm"
              />
            </div>
            <button
              type="button"
              disabled={saving}
              onClick={() => runSave("Portfolio Section", () => savePortfolioSectionContent(portForm))}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#121212] text-white text-xs font-semibold rounded-xl cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Save Portfolio Section</span>
            </button>
          </div>
        )}

        {tab === "approach" && (
          <div className="space-y-5 bg-white p-6 rounded-2xl border border-[#E5E2DC]">
            <h2 className="text-lg font-bold">My Approach</h2>
            <div>
              <label className="block text-xs font-semibold uppercase mb-1.5">Section Label</label>
              <input
                value={appForm.sectionLabel}
                onChange={(e) => setAppForm({ ...appForm, sectionLabel: e.target.value })}
                className="w-full px-4 py-2.5 bg-[#FAF9F6] border border-[#E0DCD5] rounded-xl text-sm"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase mb-1.5">Headline Line 1</label>
                <input
                  value={appForm.headlineLine1}
                  onChange={(e) => setAppForm({ ...appForm, headlineLine1: e.target.value })}
                  className="w-full px-4 py-2.5 bg-[#FAF9F6] border border-[#E0DCD5] rounded-xl text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase mb-1.5">Headline Line 2</label>
                <input
                  value={appForm.headlineLine2}
                  onChange={(e) => setAppForm({ ...appForm, headlineLine2: e.target.value })}
                  className="w-full px-4 py-2.5 bg-[#FAF9F6] border border-[#E0DCD5] rounded-xl text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase mb-1.5">Description</label>
              <textarea
                rows={2}
                value={appForm.description}
                onChange={(e) => setAppForm({ ...appForm, description: e.target.value })}
                className="w-full px-4 py-2.5 bg-[#FAF9F6] border border-[#E0DCD5] rounded-xl text-sm"
              />
            </div>
            <button
              type="button"
              disabled={saving}
              onClick={() => runSave("Approach", () => saveApproachContent(appForm))}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#121212] text-white text-xs font-semibold rounded-xl cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Save Approach</span>
            </button>
          </div>
        )}

        {tab === "cta" && (
          <div className="space-y-5 bg-white p-6 rounded-2xl border border-[#E5E2DC]">
            <h2 className="text-lg font-bold">CTA & Orbit</h2>
            <div>
              <label className="block text-xs font-semibold uppercase mb-1.5">Eyebrow</label>
              <input
                value={ctaForm.eyebrow}
                onChange={(e) => setCtaForm({ ...ctaForm, eyebrow: e.target.value })}
                className="w-full px-4 py-2.5 bg-[#FAF9F6] border border-[#E0DCD5] rounded-xl text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase mb-1.5">Headline</label>
              <textarea
                rows={2}
                value={ctaForm.headline}
                onChange={(e) => setCtaForm({ ...ctaForm, headline: e.target.value })}
                className="w-full px-4 py-2.5 bg-[#FAF9F6] border border-[#E0DCD5] rounded-xl text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase mb-1.5">Description</label>
              <textarea
                rows={3}
                value={ctaForm.description}
                onChange={(e) => setCtaForm({ ...ctaForm, description: e.target.value })}
                className="w-full px-4 py-2.5 bg-[#FAF9F6] border border-[#E0DCD5] rounded-xl text-sm"
              />
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={ctaForm.showOrbit !== false}
                onChange={(e) => setCtaForm({ ...ctaForm, showOrbit: e.target.checked })}
              />
              <span>Show Orbiting Cards</span>
            </label>
            <button
              type="button"
              disabled={saving}
              onClick={() => runSave("CTA", () => saveCTAContent(ctaForm))}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#121212] text-white text-xs font-semibold rounded-xl cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Save CTA</span>
            </button>
          </div>
        )}

        {tab === "preloader" && (
          <div className="space-y-5 bg-white p-6 rounded-2xl border border-[#E5E2DC]">
            <h2 className="text-lg font-bold">Preloader Curtain</h2>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={preForm.enabled !== false}
                onChange={(e) => setPreForm({ ...preForm, enabled: e.target.checked })}
              />
              <span>Enable Curtain Preloader</span>
            </label>
            <div>
              <label className="block text-xs font-semibold uppercase mb-1.5">Caption Label</label>
              <input
                value={preForm.label}
                onChange={(e) => setPreForm({ ...preForm, label: e.target.value })}
                className="w-full px-4 py-2.5 bg-[#FAF9F6] border border-[#E0DCD5] rounded-xl text-sm"
              />
            </div>
            <button
              type="button"
              disabled={saving}
              onClick={() => runSave("Preloader", () => savePreloaderContent(preForm))}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#121212] text-white text-xs font-semibold rounded-xl cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Save Preloader</span>
            </button>
          </div>
        )}

        {tab === "projects" && (
          <div className="space-y-5 bg-white p-6 rounded-2xl border border-[#E5E2DC]">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">Projects ({siteData.projects.length})</h2>
              <button
                type="button"
                onClick={() =>
                  runSave("New Project", () =>
                    saveProject({
                      title: "New Project",
                      category: "Brand Identity",
                      year: "2026",
                      description: "",
                      projectUrl: "https://dribbble.com/salmandesign64",
                      thumbnailUrl: "",
                      heroImageUrl: "",
                      galleryImages: [],
                      isPublished: true,
                    }),
                  )
                }
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#121212] text-white text-xs font-semibold rounded-xl cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Project</span>
              </button>
            </div>
            <div className="space-y-3">
              {siteData.projects.map((p) => (
                <div
                  key={p.id}
                  className="p-4 border border-[#E5E2DC] rounded-xl flex items-center justify-between gap-4"
                >
                  <div>
                    <div className="font-semibold text-sm">{p.title}</div>
                    <div className="text-xs text-[#777]">
                      {p.category} · {p.year}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => runSave("Delete Project", () => deleteProject(p.id))}
                    className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                    title="Delete project"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "settings" && (
          <div className="space-y-5 bg-white p-6 rounded-2xl border border-[#E5E2DC]">
            <h2 className="text-lg font-bold">Site Settings & Footer</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase mb-1.5">Designer Name</label>
                <input
                  value={settingsForm.designerName}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, designerName: e.target.value })
                  }
                  className="w-full px-4 py-2.5 bg-[#FAF9F6] border border-[#E0DCD5] rounded-xl text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase mb-1.5">Contact Email</label>
                <input
                  value={settingsForm.contactEmail}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, contactEmail: e.target.value })
                  }
                  className="w-full px-4 py-2.5 bg-[#FAF9F6] border border-[#E0DCD5] rounded-xl text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase mb-1.5">Footer Bio</label>
              <textarea
                rows={2}
                value={settingsForm.footerBio}
                onChange={(e) => setSettingsForm({ ...settingsForm, footerBio: e.target.value })}
                className="w-full px-4 py-2.5 bg-[#FAF9F6] border border-[#E0DCD5] rounded-xl text-sm"
              />
            </div>
            <button
              type="button"
              disabled={saving}
              onClick={() => runSave("Settings", () => saveSiteSettings(settingsForm))}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#121212] text-white text-xs font-semibold rounded-xl cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Save Settings</span>
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
