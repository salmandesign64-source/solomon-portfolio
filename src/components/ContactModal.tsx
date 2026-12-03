import { AlertCircle, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import React, { useEffect, useRef, useState } from "react";
import { EditorialButton } from "@/components/MotionPrimitives";
import { submitInquiry } from "@/lib/firebase";
import { pauseSmoothScroll, resumeSmoothScroll } from "@/lib/smoothScroll";

interface ContactModalProps {
  isOpen: boolean;
  onClose: () => void;
  destinationEmail?: string;
}

interface FormErrors {
  name?: string;
  email?: string;
  phone?: string;
  message?: string;
}

export function ContactModal({
  isOpen,
  onClose,
  destinationEmail = "salmandesign64@gmail.com",
}: ContactModalProps) {
  const [form, setForm] = useState({ name: "", email: "", phone: "", message: "" });
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const modalRef = useRef<HTMLDivElement | null>(null);
  const nameInputRef = useRef<HTMLInputElement | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const focusedOnceRef = useRef(false);

  useEffect(() => {
    if (!isOpen) {
      document.body.style.overflow = "";
      resumeSmoothScroll("contact-modal");
      focusedOnceRef.current = false;
      return;
    }

    document.body.style.overflow = "hidden";
    pauseSmoothScroll("contact-modal");

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCloseRef.current();
    };
    window.addEventListener("keydown", onKeyDown);

    let focusTimer: number | null = null;
    if (!focusedOnceRef.current) {
      focusedOnceRef.current = true;
      focusTimer = window.setTimeout(() => nameInputRef.current?.focus(), 120);
    }

    return () => {
      document.body.style.overflow = "";
      resumeSmoothScroll("contact-modal");
      window.removeEventListener("keydown", onKeyDown);
      if (focusTimer) clearTimeout(focusTimer);
    };
  }, [isOpen]);

  const validate = () => {
    const nextErrors: FormErrors = {};
    if (!form.name.trim()) nextErrors.name = "Please enter your name.";
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!form.email.trim()) {
      nextErrors.email = "Please enter your email address.";
    } else if (!emailRe.test(form.email.trim())) {
      nextErrors.email = "Please enter a valid email address.";
    }
    if (!form.phone.trim()) nextErrors.phone = "Please enter your mobile number.";
    if (!form.message.trim()) {
      nextErrors.message = "Please enter your project details or message.";
    } else if (form.message.trim().length < 5) {
      nextErrors.message = "Message must be at least 5 characters long.";
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);
    if (!validate()) return;

    setSubmitting(true);
    try {
      submitInquiry({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        message: form.message.trim(),
      }).catch((err) => console.warn("Background database inquiry logging notice:", err));

      const res = await fetch("/api/send-inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          message: form.message.trim(),
        }),
      });
      const isJson = res.headers.get("content-type")?.includes("application/json");
      const json = isJson
        ? ((await res.json()) as { ok?: boolean; error?: string })
        : { ok: false, error: `Server returned unexpected response (${res.status}).` };
      if (!res.ok || !json.ok) {
        throw new Error(
          json.error || "Failed to dispatch inquiry. Please check your connection and try again.",
        );
      }
      setSubmitted(true);
    } catch (err) {
      console.error("Contact submission error:", err);
      setServerError(
        err instanceof Error
          ? err.message
          : "Unable to deliver your message. Your entered details have been preserved. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setForm({ name: "", email: "", phone: "", message: "" });
    setErrors({});
    setServerError(null);
    setSubmitted(false);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          data-lenis-prevent
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
          className="fixed inset-0 z-[100] flex justify-center p-4 sm:p-6 overflow-y-auto no-scrollbar bg-black/85 backdrop-blur-md transition-opacity duration-300"
          style={{ colorScheme: "dark" }}
        >
          <motion.div
            ref={modalRef}
            role="dialog"
            aria-modal="true"
            aria-label="Project inquiry form"
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.28, ease: [0.23, 1, 0.32, 1] }}
            className="relative w-full max-w-[760px] border border-white/[0.16] rounded-none shadow-[0_32px_96px_rgba(0,0,0,0.65)] my-auto"
          >
            <div className="relative z-10 w-full bg-[#0A0A0A] text-white rounded-none font-['Inter_Tight',sans-serif] overflow-hidden">
              <div className="grid grid-cols-1 sm:grid-cols-12 border-b border-white/[0.08]">
                <div className="sm:col-span-9 p-5 sm:p-8 sm:border-r border-white/[0.08] flex flex-col gap-2">
                  <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-white/65">
                    Contact
                  </span>
                  <h2 className="text-2xl sm:text-[32px] font-medium tracking-[-0.03em] leading-[1.1] text-white">
                    Let’s work together.
                  </h2>
                  <p className="text-sm text-white/65 font-normal leading-relaxed">
                    Direct inquiries go to{" "}
                    <span className="text-white/95 font-medium">{destinationEmail}</span>
                  </p>
                </div>

                <div className="sm:col-span-3 p-5 sm:p-8 flex items-center sm:items-start justify-between sm:justify-end border-t sm:border-t-0 border-white/[0.08]">
                  <span className="sm:hidden text-[11px] uppercase tracking-[0.16em] text-white/65 font-medium">
                    Project Inquiry
                  </span>
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close modal"
                    title="Close"
                    className="inline-flex items-center justify-center w-11 h-11 rounded-none bg-transparent hover:bg-white/[0.10] border border-white/[0.16] text-white/80 hover:text-white transition-colors duration-200 cursor-pointer shrink-0"
                  >
                    <X className="w-4 h-4 stroke-[2]" />
                  </button>
                </div>
              </div>

              {submitted ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                  className="flex flex-col"
                >
                  <div className="p-8 sm:p-12 border-b border-white/[0.08] flex flex-col gap-3">
                    <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-white/40">
                      Inquiry Delivered
                    </span>
                    <h3 className="text-2xl sm:text-3xl font-medium tracking-[-0.03em] text-white">
                      Message sent successfully.
                    </h3>
                    <p className="text-sm sm:text-base text-white/55 font-normal leading-relaxed max-w-md">
                      Thanks for reaching out. I will review your project details and reply to your
                      email shortly.
                    </p>
                  </div>

                  <div className="p-6 sm:px-8 sm:py-6 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
                    <button
                      type="button"
                      onClick={resetForm}
                      className="text-xs uppercase tracking-[0.14em] text-white/65 hover:text-white transition-colors cursor-pointer text-left font-medium"
                    >
                      Send Another Inquiry
                    </button>
                    <EditorialButton type="button" variant="dark" onClick={onClose} showArrow={false}>
                      Close Window
                    </EditorialButton>
                  </div>
                </motion.div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="flex flex-col">
                  {serverError && (
                    <motion.div
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="px-6 sm:px-8 py-4 border-b border-white/[0.08] bg-red-500/[0.08] text-red-300 text-xs sm:text-sm flex items-start gap-3"
                    >
                      <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                      <div className="flex-1">
                        <span className="font-medium block mb-0.5">Delivery Notice</span>
                        <span className="text-red-200/85">{serverError}</span>
                      </div>
                    </motion.div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 border-b border-white/[0.08]">
                    <div className="p-6 sm:p-8 sm:border-r border-b sm:border-b-0 border-white/[0.08] flex flex-col gap-2.5">
                      <label
                        htmlFor="inquiry-field-name"
                        className="text-[11px] font-medium uppercase tracking-[0.16em] text-white/40 cursor-pointer"
                      >
                        Name *
                      </label>
                      <input
                        id="inquiry-field-name"
                        ref={nameInputRef}
                        type="text"
                        name="name"
                        autoComplete="name"
                        value={form.name}
                        onChange={(e) => {
                          const val = e.target.value;
                          setForm((prev) => ({ ...prev, name: val }));
                          if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                        }}
                        placeholder="Your full name"
                        disabled={submitting}
                        className={`w-full bg-transparent pb-2 border-b text-[15px] text-white placeholder:text-white/25 focus:outline-none transition-colors ${
                          errors.name
                            ? "border-red-400/80 focus:border-red-400"
                            : "border-white/[0.12] focus:border-white"
                        }`}
                      />
                      {errors.name && (
                        <span className="text-[11px] text-red-400 font-normal">{errors.name}</span>
                      )}
                    </div>

                    <div className="p-6 sm:p-8 flex flex-col gap-2.5">
                      <label
                        htmlFor="inquiry-field-email"
                        className="text-[11px] font-medium uppercase tracking-[0.16em] text-white/40 cursor-pointer"
                      >
                        Email *
                      </label>
                      <input
                        id="inquiry-field-email"
                        type="email"
                        name="email"
                        autoComplete="email"
                        value={form.email}
                        onChange={(e) => {
                          const val = e.target.value;
                          setForm((prev) => ({ ...prev, email: val }));
                          if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                        }}
                        placeholder="client@company.com"
                        disabled={submitting}
                        className={`w-full bg-transparent pb-2 border-b text-[15px] text-white placeholder:text-white/25 focus:outline-none transition-colors ${
                          errors.email
                            ? "border-red-400/80 focus:border-red-400"
                            : "border-white/[0.12] focus:border-white"
                        }`}
                      />
                      {errors.email && (
                        <span className="text-[11px] text-red-400 font-normal">{errors.email}</span>
                      )}
                    </div>
                  </div>

                  <div className="p-6 sm:p-8 border-b border-white/[0.08] flex flex-col gap-2.5">
                    <label
                      htmlFor="inquiry-field-phone"
                      className="text-[11px] font-medium uppercase tracking-[0.16em] text-white/40 cursor-pointer"
                    >
                      Mobile Number *
                    </label>
                    <input
                      id="inquiry-field-phone"
                      type="tel"
                      name="phone"
                      autoComplete="tel"
                      value={form.phone}
                      onChange={(e) => {
                        const val = e.target.value;
                        setForm((prev) => ({ ...prev, phone: val }));
                        if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined }));
                      }}
                      placeholder="+1 (555) 019-2834"
                      disabled={submitting}
                      className={`w-full bg-transparent pb-2 border-b text-[15px] text-white placeholder:text-white/25 focus:outline-none transition-colors ${
                        errors.phone
                          ? "border-red-400/80 focus:border-red-400"
                          : "border-white/[0.12] focus:border-white"
                      }`}
                    />
                    {errors.phone && (
                      <span className="text-[11px] text-red-400 font-normal">{errors.phone}</span>
                    )}
                  </div>

                  <div className="p-6 sm:p-8 border-b border-white/[0.08] flex flex-col gap-2.5">
                    <label
                      htmlFor="inquiry-field-message"
                      className="text-[11px] font-medium uppercase tracking-[0.16em] text-white/40 cursor-pointer"
                    >
                      Project / Message *
                    </label>
                    <textarea
                      id="inquiry-field-message"
                      rows={3}
                      name="message"
                      value={form.message}
                      onChange={(e) => {
                        const val = e.target.value;
                        setForm((prev) => ({ ...prev, message: val }));
                        if (errors.message) setErrors((prev) => ({ ...prev, message: undefined }));
                      }}
                      placeholder="Tell me about your project scope, timeline, or goals..."
                      disabled={submitting}
                      className={`w-full bg-transparent pb-2 border-b text-[15px] text-white placeholder:text-white/25 focus:outline-none transition-colors resize-none ${
                        errors.message
                          ? "border-red-400/80 focus:border-red-400"
                          : "border-white/[0.12] focus:border-white"
                      }`}
                    />
                    {errors.message && (
                      <span className="text-[11px] text-red-400 font-normal">{errors.message}</span>
                    )}
                  </div>

                  <div className="px-6 sm:px-8 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <span className="text-xs text-white/45 font-normal">
                      Available for select design collaborations & brand direction.
                    </span>
                    <EditorialButton
                      type="submit"
                      variant="dark"
                      disabled={submitting}
                      showArrow={!submitting}
                      className="w-full sm:w-auto shrink-0"
                    >
                      {submitting ? "Sending Inquiry..." : "Send Inquiry"}
                    </EditorialButton>
                  </div>
                </form>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
