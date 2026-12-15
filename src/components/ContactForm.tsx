"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, ChevronDown, CircleAlert, CircleCheck, Layers, LoaderCircle, Mail, MessageCircle, User } from "lucide-react";
import { validateContact, type ContactErrors, type ContactInput } from "@/lib/contact";
import { PREFILL_EVENT } from "@/lib/prefill";
import { site } from "@/data/site";

/** Project types offered in the form. The chosen type becomes the message subject, so the API is unchanged. */
export const PROJECT_TYPES = [
  "Front-End Development",
  "Full-Stack / MERN Development",
  "Next.js Development",
  "UI/UX Implementation",
  "Other",
] as const;
type ProjectType = (typeof PROJECT_TYPES)[number] | "";

/** Services section cards pre-select the closest project type ("<Service title> enquiry"). */
const SERVICE_TO_TYPE: Record<string, ProjectType> = {
  "Front-End Development": "Front-End Development",
  "Full-Stack Development": "Full-Stack / MERN Development",
  "Web Application Development": "Other",
};

type Fields = { name: string; email: string; projectType: ProjectType; message: string };
type FieldErrors = Partial<Record<keyof Fields, string>>;
type Status = { kind: "idle" | "sending" | "success" | "error"; text?: string };
const empty: Fields = { name: "", email: "", projectType: "", message: "" };

/** Subject sent to the API: the project type, or the service that pre-filled the form when it maps to "Other". */
function subjectFor(f: Fields, service: string | null) {
  if (!f.projectType) return "";
  if (f.projectType === "Other" && service) return `${service} enquiry`;
  return `${f.projectType} enquiry`;
}

function validate(f: Fields, service: string | null): FieldErrors {
  const input: ContactInput = { name: f.name, email: f.email, subject: subjectFor(f, service), message: f.message };
  const { subject, ...rest }: ContactErrors = validateContact(input);
  const e: FieldErrors = { ...rest };
  if (!f.projectType) e.projectType = "Please choose a project type.";
  else if (subject) e.projectType = subject;
  // Keep the on-screen order: name, email, project type, message
  const order: (keyof Fields)[] = ["name", "email", "projectType", "message"];
  return Object.fromEntries(order.filter((k) => e[k]).map((k) => [k, e[k]])) as FieldErrors;
}

export default function ContactForm() {
  const [form, setForm] = useState<Fields>(empty);
  const [service, setService] = useState<string | null>(null);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [touched, setTouched] = useState<Partial<Record<keyof Fields, boolean>>>({});
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const sending = useRef(false);
  const honeypot = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onPrefill = (e: Event) => {
      const title = String((e as CustomEvent<string>).detail || "").replace(/\s+enquiry$/i, "");
      const type = SERVICE_TO_TYPE[title];
      if (!type) return;
      setService(title);
      setForm((f) => ({ ...f, projectType: type }));
    };
    window.addEventListener(PREFILL_EVENT, onPrefill);
    return () => window.removeEventListener(PREFILL_EVENT, onPrefill);
  }, []);

  const update = (k: keyof Fields) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const next = { ...form, [k]: e.target.value } as Fields;
    if (k === "projectType") setService(null);
    setForm(next);
    if (touched[k]) setErrors(validate(next, k === "projectType" ? null : service));
    if (status.kind !== "idle" && status.kind !== "sending") setStatus({ kind: "idle" });
  };
  const blur = (k: keyof Fields) => () => {
    setTouched((t) => ({ ...t, [k]: true }));
    setErrors(validate(form, service));
  };

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sending.current) return; // no duplicate submissions
    const errs = validate(form, service);
    setErrors(errs);
    setTouched({ name: true, email: true, projectType: true, message: true });
    const first = Object.keys(errs)[0];
    if (first) {
      document.getElementById(`cf-${first}`)?.focus();
      setStatus({ kind: "error", text: "Please fix the highlighted fields." });
      return;
    }
    sending.current = true;
    setStatus({ kind: "sending" });
    try {
      let res: Response;
      const subject = subjectFor(form, service);
      const bot = honeypot.current?.value || "";
      try {
        if (site.formspreeId) {
          // Direct to Formspree (works on static hosts too). A filled honeypot means a bot:
          // pretend success and send nothing.
          if (bot) res = new Response(JSON.stringify({ ok: true }), { status: 200 });
          else {
            const ctrl = new AbortController();
            const timer = setTimeout(() => ctrl.abort(), 12_000);
            try {
              const fs = await fetch(`https://formspree.io/f/${encodeURIComponent(site.formspreeId)}`, {
                method: "POST",
                headers: { Accept: "application/json", "Content-Type": "application/json" },
                body: JSON.stringify({
                  name: form.name.trim(),
                  email: form.email.trim(),
                  _replyto: form.email.trim(),
                  _subject: `[Umer Azan] ${subject}`,
                  "project type": subject,
                  message: form.message.trim(),
                }),
                signal: ctrl.signal,
              });
              const ok = fs.ok;
              res = new Response(
                JSON.stringify(ok ? { ok: true } : { ok: false, code: fs.status === 429 ? "rate_limited" : "provider_error" }),
                { status: ok ? 200 : fs.status },
              );
            } finally {
              clearTimeout(timer);
            }
          }
        } else {
          res = await fetch("/api/contact", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name: form.name, email: form.email, subject, message: form.message, company: bot }),
          });
        }
      } catch {
        setStatus({ kind: "error", text: "Couldn't reach the server. Please check your connection and try again." });
        return;
      }
      const data: { ok?: boolean; code?: string; error?: string; errors?: ContactErrors } = await res.json().catch(() => ({}));
      if (res.ok && data.ok) {
        setForm(empty);
        setService(null);
        setTouched({});
        setErrors({});
        setStatus({ kind: "success", text: "Thanks! Your message has been sent. I'll get back to you soon." });
        return;
      }
      switch (data.code) {
        case "validation": {
          if (data.errors) {
            const { subject, ...rest } = data.errors;
            setErrors({ ...rest, ...(subject ? { projectType: subject } : {}) });
          }
          setStatus({ kind: "error", text: data.error || "Please fix the highlighted fields." });
          break;
        }
        case "rate_limited":
          setStatus({ kind: "error", text: data.error || "Too many messages. Please try again in a few minutes." });
          break;
        case "not_configured":
          setStatus({ kind: "error", text: "The contact form isn't connected yet. Please try again later." });
          break;
        default:
          // provider_error, timeout, or an unexpected response (e.g. no API on a static host)
          setStatus({ kind: "error", text: "Your message couldn't be sent right now. Please try again later." });
      }
    } finally {
      sending.current = false;
    }
  }

  const err = (k: keyof Fields) => (touched[k] ? errors[k] : undefined);
  const fieldProps = (k: keyof Fields) => ({
    id: `cf-${k}`,
    name: k,
    value: form[k],
    onChange: update(k),
    onBlur: blur(k),
    required: true,
    "aria-invalid": err(k) ? true : undefined,
    "aria-describedby": err(k) ? `cf-${k}-err` : undefined,
  });
  const Err = ({ k }: { k: keyof Fields }) =>
    err(k) ? (
      <p id={`cf-${k}-err`} className="cf-err">
        <CircleAlert aria-hidden />
        {err(k)}
      </p>
    ) : null;
  const isSending = status.kind === "sending";

  return (
    <form onSubmit={onSubmit} noValidate aria-label="Contact form" aria-busy={isSending} className="cf-form">
      <input type="hidden" id="cf-subject" name="subject" value={subjectFor(form, service)} />
      <div className="cf-row">
        <div>
          <label htmlFor="cf-name" className="sr-only">Your Name</label>
          <div className="cf-box">
            <User className="cf-icon" aria-hidden />
            <input {...fieldProps("name")} type="text" autoComplete="name" placeholder="Your Name" className="cf-field" />
          </div>
          <Err k="name" />
        </div>
        <div>
          <label htmlFor="cf-email" className="sr-only">Your Email</label>
          <div className="cf-box">
            <Mail className="cf-icon" aria-hidden />
            <input {...fieldProps("email")} type="email" autoComplete="email" inputMode="email" placeholder="Your Email" className="cf-field" />
          </div>
          <Err k="email" />
        </div>
      </div>
      <div>
        <label htmlFor="cf-projectType" className="sr-only">Project Type</label>
        <div className="cf-box">
          <Layers className="cf-icon" aria-hidden />
          <select {...fieldProps("projectType")} className={`cf-field cf-select ${form.projectType ? "" : "is-empty"}`}>
            <option value="" disabled>
              Project Type
            </option>
            {PROJECT_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
          <ChevronDown className="cf-chev" aria-hidden />
        </div>
        <Err k="projectType" />
      </div>
      <div>
        <label htmlFor="cf-message" className="sr-only">Tell me about your project</label>
        <div className="cf-box cf-box-area">
          <MessageCircle className="cf-icon" aria-hidden />
          <textarea {...fieldProps("message")} rows={4} placeholder="Tell me about your project..." className="cf-field cf-area" />
        </div>
        <Err k="message" />
      </div>
      {/* Honeypot for bots: hidden from people and assistive tech */}
      <input ref={honeypot} type="text" name="company" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />

      <button type="submit" disabled={isSending} className="cf-send">
        {isSending ? (
          <>
            <LoaderCircle className="h-5 w-5 animate-spin" aria-hidden /> Sending…
          </>
        ) : (
          <>
            Send Message <ArrowUpRight className="h-6 w-6" aria-hidden />
          </>
        )}
      </button>
      <div aria-live="polite" className="cf-status">
        {(status.kind === "success" || status.kind === "error") && (
          <p key={status.kind + status.text} role={status.kind === "error" ? "alert" : "status"} className={`status-in cf-note is-${status.kind}`}>
            {status.kind === "success" ? <CircleCheck aria-hidden /> : <CircleAlert aria-hidden />}
            <span>{status.text}</span>
          </p>
        )}
      </div>
    </form>
  );
}
