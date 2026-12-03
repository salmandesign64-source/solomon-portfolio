import { metric } from "@vercel/functions";
import nodemailer from "nodemailer";

const DEFAULT_RECIPIENT = "salmandesign64@gmail.com";
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface InquiryBody {
  name: string;
  email: string;
  phone: string;
  message: string;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function jsonResponse(payload: Record<string, unknown>, status = 200): Response {
  return Response.json(payload, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

function validateBody(raw: unknown): { ok: true; data: InquiryBody } | { ok: false; error: string } {
  if (!raw || typeof raw !== "object") {
    return { ok: false, error: "Invalid request payload." };
  }

  const record = raw as Record<string, unknown>;
  const name = typeof record.name === "string" ? record.name.trim() : "";
  const email = typeof record.email === "string" ? record.email.trim() : "";
  const phone = typeof record.phone === "string" ? record.phone.trim() : "";
  const message = typeof record.message === "string" ? record.message.trim() : "";

  if (!name || name.length > 200) {
    return { ok: false, error: "Please enter a valid name." };
  }
  if (!email || email.length > 254 || !EMAIL_RE.test(email)) {
    return { ok: false, error: "Please enter a valid email address." };
  }
  if (!phone || phone.length > 50) {
    return { ok: false, error: "Please enter a valid mobile number." };
  }
  if (message.length < 5 || message.length > 5000) {
    return { ok: false, error: "Message must be between 5 and 5000 characters." };
  }

  return { ok: true, data: { name, email, phone, message } };
}

function buildEmailContent(data: InquiryBody) {
  const safeName = escapeHtml(data.name);
  const safeEmail = escapeHtml(data.email);
  const safePhone = escapeHtml(data.phone);
  const safeMessage = escapeHtml(data.message).replace(/\r?\n/g, "<br />");
  const timestamp = new Date().toISOString();

  const subject = `New Project Inquiry from ${data.name}`;
  const text = [
    "New Project Inquiry — Solomon Portfolio",
    "",
    `Name: ${data.name}`,
    `Email: ${data.email}`,
    `Mobile Number: ${data.phone}`,
    "",
    "Project / Message:",
    data.message,
    "",
    `Submitted at: ${timestamp}`,
  ].join("\n");

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; background: #0a0a0a; color: #ffffff; border: 1px solid #262626; padding: 32px;">
      <p style="margin: 0 0 8px; font-size: 11px; letter-spacing: 0.16em; text-transform: uppercase; color: #a3a3a3;">
        New Portfolio Inquiry
      </p>
      <h1 style="margin: 0 0 24px; font-size: 24px; font-weight: 500; letter-spacing: -0.02em; color: #ffffff;">
        ${safeName} reached out
      </h1>
      <table style="width: 100%; border-collapse: collapse; border-top: 1px solid #262626; margin-bottom: 24px;">
        <tr>
          <td style="padding: 12px 0; border-bottom: 1px solid #262626; color: #a3a3a3; font-size: 12px; text-transform: uppercase; letter-spacing: 0.1em; width: 140px;">Name</td>
          <td style="padding: 12px 0; border-bottom: 1px solid #262626; color: #ffffff; font-size: 15px;">${safeName}</td>
        </tr>
        <tr>
          <td style="padding: 12px 0; border-bottom: 1px solid #262626; color: #a3a3a3; font-size: 12px; text-transform: uppercase; letter-spacing: 0.1em;">Email</td>
          <td style="padding: 12px 0; border-bottom: 1px solid #262626; color: #ffffff; font-size: 15px;"><a href="mailto:${safeEmail}" style="color: #ffffff;">${safeEmail}</a></td>
        </tr>
        <tr>
          <td style="padding: 12px 0; border-bottom: 1px solid #262626; color: #a3a3a3; font-size: 12px; text-transform: uppercase; letter-spacing: 0.1em;">Mobile</td>
          <td style="padding: 12px 0; border-bottom: 1px solid #262626; color: #ffffff; font-size: 15px;">${safePhone}</td>
        </tr>
      </table>
      <p style="margin: 0 0 8px; font-size: 12px; letter-spacing: 0.1em; text-transform: uppercase; color: #a3a3a3;">
        Project / Message
      </p>
      <div style="padding: 16px; background: #141414; border: 1px solid #262626; color: #f5f5f5; font-size: 15px; line-height: 1.6;">
        ${safeMessage}
      </div>
      <p style="margin: 24px 0 0; font-size: 12px; color: #737373;">
        Reply directly to this email to respond to ${safeName}. Sent ${timestamp}.
      </p>
    </div>
  `.trim();

  return { subject, text, html };
}

async function sendViaResend(
  apiKey: string,
  recipient: string,
  replyTo: string,
  subject: string,
  html: string,
  text: string,
) {
  const from = process.env.RESEND_FROM_EMAIL?.trim() || "Solomon Portfolio <onboarding@resend.dev>";
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [recipient],
      reply_to: replyTo,
      subject,
      html,
      text,
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Resend API error (${res.status}): ${body}`);
  }
}

async function sendViaGmailSmtp(
  gmailUser: string,
  appPassword: string,
  recipient: string,
  replyTo: string,
  subject: string,
  html: string,
  text: string,
) {
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: gmailUser,
      pass: appPassword.replace(/\s+/g, ""),
    },
  });

  await transporter.sendMail({
    from: `"Solomon Portfolio" <${gmailUser}>`,
    to: recipient,
    replyTo,
    subject,
    text,
    html,
  });
}

export default {
  async fetch(request: Request): Promise<Response> {
    const startedAt = performance.now();
    let outcome = "error";
    let provider = "none";

    try {
      if (request.method === "OPTIONS") {
        return new Response(null, { status: 204 });
      }
      if (request.method !== "POST") {
        outcome = "method_not_allowed";
        return jsonResponse({ ok: false, error: "Method not allowed." }, 405);
      }

      let rawBody: unknown;
      try {
        rawBody = await request.json();
      } catch {
        outcome = "validation_error";
        return jsonResponse({ ok: false, error: "Invalid JSON request body." }, 400);
      }

      const validated = validateBody(rawBody);
      if (!validated.ok) {
        outcome = "validation_error";
        return jsonResponse({ ok: false, error: validated.error }, 400);
      }

      const recipient =
        process.env.INQUIRY_TO_EMAIL?.trim() ||
        process.env.GMAIL_USER?.trim() ||
        DEFAULT_RECIPIENT;
      const resendKey = process.env.RESEND_API_KEY?.trim();
      const gmailPassword = process.env.GMAIL_APP_PASSWORD?.trim();
      const gmailUser = process.env.GMAIL_USER?.trim() || recipient;

      const { subject, text, html } = buildEmailContent(validated.data);

      if (resendKey) {
        provider = "resend";
        await sendViaResend(resendKey, recipient, validated.data.email, subject, html, text);
        outcome = "success";
        return jsonResponse({ ok: true });
      }

      if (gmailPassword) {
        provider = "gmail_smtp";
        await sendViaGmailSmtp(
          gmailUser,
          gmailPassword,
          recipient,
          validated.data.email,
          subject,
          html,
          text,
        );
        outcome = "success";
        return jsonResponse({ ok: true });
      }

      outcome = "config_missing";
      console.error("Inquiry endpoint missing RESEND_API_KEY or GMAIL_APP_PASSWORD env var.");
      return jsonResponse(
        {
          ok: false,
          code: "EMAIL_NOT_CONFIGURED",
          error:
            "Email delivery is not activated yet on the server. Add GMAIL_APP_PASSWORD or RESEND_API_KEY in Vercel Environment Variables.",
        },
        503,
      );
    } catch (err) {
      outcome = "error";
      console.error("Inquiry delivery failure:", err);
      return jsonResponse(
        {
          ok: false,
          error: "Unable to send inquiry right now. Please try again in a moment.",
        },
        500,
      );
    } finally {
      metric("inquiries.submitted", 1, { outcome, provider });
      metric("inquiries.duration_ms", Math.round(performance.now() - startedAt), { outcome });
    }
  },
};
