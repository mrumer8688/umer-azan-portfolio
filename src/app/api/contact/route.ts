import { NextResponse } from "next/server";
import { site } from "@/data/site";
import { validateContact, type ContactInput } from "@/lib/contact";

/**
 * Contact endpoint. Responses are JSON: { ok: true } or { ok: false, code, error, errors? }.
 * code: "bad_request" | "validation" | "rate_limited" | "not_configured" | "provider_error" | "timeout"
 *
 * Delivery (first one configured wins):
 *   1. Resend   — RESEND_API_KEY + CONTACT_TO_EMAIL (+ optional CONTACT_FROM_EMAIL)
 *   2. Formspree — FORMSPREE_FORM_ID
 */
export const runtime = "nodejs";

type Code = "bad_request" | "validation" | "rate_limited" | "not_configured" | "provider_error" | "timeout";
const fail = (status: number, code: Code, error: string, extra: Record<string, unknown> = {}) =>
  NextResponse.json({ ok: false, code, error, ...extra }, { status });

const TIMEOUT_MS = 10_000;

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

// Basic in-memory rate limit (per server instance): 5 messages / 10 minutes / IP.
const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now();
  const list = (hits.get(ip) || []).filter((t) => now - t < 10 * 60_000);
  list.push(now);
  hits.set(ip, list);
  return list.length > 5;
}

async function post(url: string, init: RequestInit) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    return await fetch(url, { ...init, method: "POST", signal: ctrl.signal });
  } finally {
    clearTimeout(timer);
  }
}

function sendWithResend(data: ContactInput, key: string, to: string) {
  const base = process.env.RESEND_API_BASE || "https://api.resend.com";
  const from = process.env.CONTACT_FROM_EMAIL || "Umer Azan Contact <onboarding@resend.dev>";
  return post(`${base}/emails`, {
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from,
      to: [to],
      reply_to: data.email,
      subject: `[Umer Azan] ${data.subject}`,
      text: `From: ${data.name} <${data.email}>\n\n${data.message}`,
      html: `<p><strong>From:</strong> ${esc(data.name)} &lt;${esc(data.email)}&gt;</p><p><strong>Subject:</strong> ${esc(
        data.subject
      )}</p><p style="white-space:pre-wrap">${esc(data.message)}</p>`,
    }),
  });
}

function sendWithFormspree(data: ContactInput, formId: string) {
  const base = process.env.FORMSPREE_API_BASE || "https://formspree.io";
  return post(`${base}/f/${encodeURIComponent(formId)}`, {
    headers: { Accept: "application/json", "Content-Type": "application/json" },
    body: JSON.stringify({ name: data.name, email: data.email, _replyto: data.email, _subject: `[Umer Azan] ${data.subject}`, message: data.message }),
  });
}

export async function POST(req: Request) {
  let body: Partial<ContactInput & { company: string }>;
  try {
    body = await req.json();
  } catch {
    return fail(400, "bad_request", "Invalid request.");
  }

  // Honeypot: bots fill hidden fields. Pretend success, send nothing.
  if (body.company) return NextResponse.json({ ok: true });

  const raw: ContactInput = {
    name: String(body.name ?? ""),
    email: String(body.email ?? ""),
    subject: String(body.subject ?? ""),
    message: String(body.message ?? ""),
  };
  const errors = validateContact(raw);
  if (Object.keys(errors).length) return fail(422, "validation", "Please fix the highlighted fields.", { errors });
  const data: ContactInput = {
    name: raw.name.trim(),
    email: raw.email.trim(),
    subject: raw.subject.trim(),
    message: raw.message.trim(),
  };

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (limited(ip)) return fail(429, "rate_limited", "Too many messages. Please try again in a few minutes.");

  const resendKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  const formspreeId = process.env.FORMSPREE_FORM_ID || site.formspreeId || undefined;
  if (!(resendKey && to) && !formspreeId) {
    console.error("[contact] No email provider configured (RESEND_API_KEY + CONTACT_TO_EMAIL, or FORMSPREE_FORM_ID).");
    return fail(503, "not_configured", "The contact form isn't connected yet.");
  }

  try {
    const res = resendKey && to ? await sendWithResend(data, resendKey, to) : await sendWithFormspree(data, formspreeId!);
    if (!res.ok) {
      console.error("[contact] Provider error", res.status, await res.text().catch(() => ""));
      return fail(502, "provider_error", "Your message couldn't be sent right now. Please try again shortly.");
    }
  } catch (e) {
    const timedOut = e instanceof Error && e.name === "AbortError";
    console.error("[contact] Delivery failed", timedOut ? "timeout" : e);
    return timedOut
      ? fail(504, "timeout", "The mail service took too long to respond. Please try again.")
      : fail(502, "provider_error", "Your message couldn't be sent right now. Please try again shortly.");
  }
  return NextResponse.json({ ok: true });
}
