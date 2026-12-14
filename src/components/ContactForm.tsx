"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, CircleAlert, CircleCheck, LoaderCircle, X } from "lucide-react";
import { validateContact, type ContactErrors, type ContactInput } from "@/lib/contact";
import { PREFILL_EVENT } from "@/lib/prefill";
import { site } from "@/data/site";

/** The design has no subject field: messages go out as a project enquiry unless a service card set one. */
const DEFAULT_SUBJECT = "Project enquiry";
const empty: ContactInput = { name: "", email: "", subject: DEFAULT_SUBJECT, message: "" };
type Status = { kind: "idle" | "sending" | "success" | "error"; text?: string; offerEmail?: boolean };

/** Message shown when the form can't deliver: points to email when one is configured. */
function unavailable(reason: string): Status {
  return site.email
    ? { kind: "error", text: `${reason} You can email me directly instead:`, offerEmail: true }
    : { kind: "error", text: `${reason} Please try again later.` };
}

export default function ContactForm() {
  const [form, setForm] = useState<ContactInput>(empty);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [touched, setTouched] = useState<Partial<Record<keyof ContactInput, boolean>>>({});
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const honeypot = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onPrefill = (e: Event) => {
      const subject = (e as CustomEvent<string>).detail;
      setForm((f) => ({ ...f, subject }));
    };
    window.addEventListener(PREFILL_EVENT, onPrefill);
    return () => window.removeEventListener(PREFILL_EVENT, onPrefill);
  }, []);

  const update = (k: keyof ContactInput) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const next = { ...form, [k]: e.target.value };
    setForm(next);
    if (touched[k]) setErrors(validateContact(next));
    if (status.kind !== "idle" && status.kind !== "sending") setStatus({ kind: "idle" });
  };
  const blur = (k: keyof ContactInput) => () => {
    setTouched((t) => ({ ...t, [k]: true }));
    setErrors(validateContact(form));
  };

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const errs = validateContact(form);
    setErrors(errs);
    setTouched({ name: true, email: true, subject: true, message: true });
    if (Object.keys(errs).length) {
      const first = Object.keys(errs)[0];
      document.getElementById(`cf-${first}`)?.focus();
      setStatus({ kind: "error", text: "Please fix the highlighted fields." });
      return;
    }
    setStatus({ kind: "sending" });
    let res: Response;
    try {
      res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, company: honeypot.current?.value || "" }),
      });
    } catch {
      setStatus(unavailable("Couldn't reach the server."));
      return;
    }
    const data: { ok?: boolean; code?: string; error?: string; errors?: ContactErrors } = await res.json().catch(() => ({}));
    if (res.ok && data.ok) {
      setForm(empty);
      setTouched({});
      setErrors({});
      setStatus({ kind: "success", text: "Thanks! Your message has been sent. I'll get back to you soon." });
      return;
    }
    switch (data.code) {
      case "validation":
        if (data.errors) setErrors(data.errors);
        setStatus({ kind: "error", text: data.error || "Please fix the highlighted fields." });
        break;
      case "rate_limited":
        setStatus({ kind: "error", text: data.error || "Too many messages. Please try again in a few minutes." });
        break;
      case "not_configured":
        setStatus(unavailable("The contact form isn't connected yet."));
        break;
      default:
        // provider_error, timeout, or an unexpected response (e.g. no API on a static host)
        setStatus(unavailable("Your message couldn't be sent right now."));
    }
  }

  const err = (k: keyof ContactInput) => (touched[k] ? errors[k] : undefined);
  const fieldProps = (k: keyof ContactInput) => ({
    id: `cf-${k}`,
    name: k,
    value: form[k],
    onChange: update(k),
    onBlur: blur(k),
    "aria-invalid": err(k) ? true : undefined,
    "aria-describedby": err(k) ? `cf-${k}-err` : undefined,
  });
  const prefilled = form.subject !== DEFAULT_SUBJECT;
  const Err = ({ k }: { k: keyof ContactInput }) =>
    err(k) ? (
      <p id={`cf-${k}-err`} className="mt-1.5 text-[13px] text-[#ff8f8f]">
        {err(k)}
      </p>
    ) : null;

  return (
    <form onSubmit={onSubmit} noValidate aria-label="Contact form" className="ct-form">
      {prefilled && (
        <p className="ct-regarding">
          <span>Regarding: {form.subject}</span>
          <button type="button" onClick={() => setForm((f) => ({ ...f, subject: DEFAULT_SUBJECT }))} aria-label="Clear the selected service">
            <X className="h-3.5 w-3.5" aria-hidden />
          </button>
        </p>
      )}
      <input type="hidden" id="cf-subject" name="subject" value={form.subject} />
      <div className="ct-row">
        <div>
          <label htmlFor="cf-name" className="sr-only">Your Name</label>
          <input {...fieldProps("name")} type="text" autoComplete="name" placeholder="Your Name" className="ct-field" />
          <Err k="name" />
        </div>
        <div>
          <label htmlFor="cf-email" className="sr-only">Your Email</label>
          <input {...fieldProps("email")} type="email" autoComplete="email" inputMode="email" placeholder="Your Email" className="ct-field" />
          <Err k="email" />
        </div>
      </div>
      <div>
        <label htmlFor="cf-message" className="sr-only">Tell me about your project</label>
        <textarea {...fieldProps("message")} rows={4} placeholder="Tell me about your project..." className="ct-field ct-area" />
        <Err k="message" />
      </div>
      {/* Honeypot for bots: hidden from people and assistive tech */}
      <input ref={honeypot} type="text" name="company" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />

      <button type="submit" disabled={status.kind === "sending"} className="ct-send">
        {status.kind === "sending" ? (
          <>
            <LoaderCircle className="h-5 w-5 animate-spin" aria-hidden /> Sending…
          </>
        ) : (
          <>
            Send Message <ArrowUpRight className="h-5 w-5" aria-hidden />
          </>
        )}
      </button>
      <div aria-live="polite" className="ct-status">
        {(status.kind === "success" || status.kind === "error") && (
          <p
            key={status.kind + status.text}
            role={status.kind === "error" ? "alert" : "status"}
            className={`status-in flex items-start gap-2 text-sm ${status.kind === "success" ? "text-[#7ee2a8]" : "text-[#ff8f8f]"}`}
          >
            {status.kind === "success" ? (
              <CircleCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
            ) : (
              <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
            )}
            <span>
              {status.text}
              {status.offerEmail && site.email && (
                <>
                  {" "}
                  <a href={`mailto:${site.email}?subject=${encodeURIComponent(form.subject)}`} className="font-semibold text-cream underline underline-offset-2 hover:text-orange">
                    {site.email}
                  </a>
                </>
              )}
            </span>
          </p>
        )}
      </div>
    </form>
  );
}
