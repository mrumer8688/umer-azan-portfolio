"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, CircleAlert, CircleCheck, FileText, LoaderCircle, Mail, PenLine, User } from "lucide-react";
import { validateContact, type ContactErrors, type ContactInput } from "@/lib/contact";
import { PREFILL_EVENT } from "@/lib/prefill";
import { site } from "@/data/site";

const empty: ContactInput = { name: "", email: "", subject: "", message: "" };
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
  const Err = ({ k }: { k: keyof ContactInput }) =>
    err(k) ? (
      <p id={`cf-${k}-err`} className="mt-1.5 text-[13px] text-[#ff8f8f]">
        {err(k)}
      </p>
    ) : null;

  return (
    <form onSubmit={onSubmit} noValidate aria-label="Contact form" className="grid gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="cf-name" className="sr-only">Full Name</label>
          <div className="relative">
            <User className="pointer-events-none absolute left-4 top-[15px] h-[18px] w-[18px] text-white/60" aria-hidden />
            <input {...fieldProps("name")} type="text" autoComplete="name" placeholder="Full Name" className="field" />
          </div>
          <Err k="name" />
        </div>
        <div>
          <label htmlFor="cf-email" className="sr-only">Email Address</label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-4 top-[15px] h-[18px] w-[18px] text-white/60" aria-hidden />
            <input {...fieldProps("email")} type="email" autoComplete="email" inputMode="email" placeholder="Email Address" className="field" />
          </div>
          <Err k="email" />
        </div>
      </div>
      <div>
        <label htmlFor="cf-subject" className="sr-only">Subject</label>
        <div className="relative">
          <FileText className="pointer-events-none absolute left-4 top-[15px] h-[18px] w-[18px] text-white/60" aria-hidden />
          <input {...fieldProps("subject")} type="text" placeholder="Subject" className="field" />
        </div>
        <Err k="subject" />
      </div>
      <div>
        <label htmlFor="cf-message" className="sr-only">Message</label>
        <div className="relative">
          <PenLine className="pointer-events-none absolute left-4 top-[15px] h-[18px] w-[18px] text-white/60" aria-hidden />
          <textarea {...fieldProps("message")} rows={5} placeholder="Your Message..." className="field min-h-[140px] resize-y" />
        </div>
        <Err k="message" />
      </div>
      {/* Honeypot for bots: hidden from people and assistive tech */}
      <input ref={honeypot} type="text" name="company" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <button type="submit" disabled={status.kind === "sending"} className="btn btn-primary sm:min-w-[12rem]">
          {status.kind === "sending" ? (
            <>
              <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden /> Sending…
            </>
          ) : (
            <>
              Send Message <ArrowUpRight className="h-4 w-4" aria-hidden />
            </>
          )}
        </button>
        <div aria-live="polite" className="min-h-[1.5rem] flex-1">
          <AnimatePresence mode="wait">
            {(status.kind === "success" || status.kind === "error") && (
              <motion.p
                key={status.kind + status.text}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                role={status.kind === "error" ? "alert" : "status"}
                className={`flex items-start gap-2 text-sm ${status.kind === "success" ? "text-[#7ee2a8]" : "text-[#ff8f8f]"}`}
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
                      <a href={`mailto:${site.email}?subject=${encodeURIComponent(form.subject)}`} className="font-semibold text-white underline underline-offset-2 hover:text-brand">
                        {site.email}
                      </a>
                    </>
                  )}
                </span>
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </div>
    </form>
  );
}
