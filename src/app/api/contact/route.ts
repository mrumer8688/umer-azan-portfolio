import { NextResponse } from "next/server";
import { validateContact, type ContactInput } from "@/lib/contact";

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

export async function POST(req: Request) {
  let body: Partial<ContactInput & { company: string }>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  // Honeypot: bots fill hidden fields. Pretend success, send nothing.
  if (body.company) return NextResponse.json({ ok: true });

  const data: ContactInput = {
    name: String(body.name ?? ""),
    email: String(body.email ?? ""),
    subject: String(body.subject ?? ""),
    message: String(body.message ?? ""),
  };
  const errors = validateContact(data);
  if (Object.keys(errors).length) {
    return NextResponse.json({ ok: false, error: "Please fix the highlighted fields.", errors }, { status: 422 });
  }

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (limited(ip)) {
    return NextResponse.json({ ok: false, error: "Too many messages. Please try again in a few minutes." }, { status: 429 });
  }

  const key = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  if (!key || !to) {
    console.error("[contact] RESEND_API_KEY or CONTACT_TO_EMAIL is not set; message not delivered.");
    return NextResponse.json(
      { ok: false, error: "The contact form isn't connected yet. Please try again later." },
      { status: 503 }
    );
  }

  const from = process.env.CONTACT_FROM_EMAIL || "Umer.dev Contact <onboarding@resend.dev>";
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from,
      to: [to],
      reply_to: data.email.trim(),
      subject: `[Umer.dev] ${data.subject.trim()}`,
      text: `From: ${data.name.trim()} <${data.email.trim()}>\n\n${data.message.trim()}`,
      html: `<p><strong>From:</strong> ${esc(data.name.trim())} &lt;${esc(data.email.trim())}&gt;</p><p><strong>Subject:</strong> ${esc(
        data.subject.trim()
      )}</p><p style="white-space:pre-wrap">${esc(data.message.trim())}</p>`,
    }),
  }).catch(() => null);

  if (!res || !res.ok) {
    console.error("[contact] Resend error", res?.status, await res?.text().catch(() => ""));
    return NextResponse.json(
      { ok: false, error: "Your message couldn't be sent right now. Please try again shortly." },
      { status: 502 }
    );
  }
  return NextResponse.json({ ok: true });
}
