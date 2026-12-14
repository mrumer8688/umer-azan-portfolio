import Image from "next/image";
import { Download, ExternalLink, FileText, Handshake, Mail, MapPin } from "lucide-react";
import { FaGithub, FaLinkedinIn } from "react-icons/fa6";
import ContactForm from "./ContactForm";
import Reveal from "./Reveal";
import { site } from "@/data/site";

/** Resume (shown only once a CV is set) and the Contact section, built to the Phase 6 reference. */
export default function ResumeContact() {
  const gh = site.socials.find((s) => s.id === "github")?.url ?? null;
  const li = site.socials.find((s) => s.id === "linkedin")?.url ?? null;
  const contacts = [
    { icon: Mail, label: "Email", value: site.email, href: site.email ? `mailto:${site.email}` : null },
    { icon: FaGithub, label: "GitHub", value: gh?.replace(/^https?:\/\/(www\.)?/, ""), href: gh },
    { icon: FaLinkedinIn, label: "LinkedIn", value: li?.replace(/^https?:\/\/(www\.)?/, ""), href: li },
  ].filter((c) => c.href && c.value) as { icon: typeof Mail; label: string; value: string; href: string }[];
  // Always-true details from the site data and the existing contact copy.
  const facts = [
    { icon: MapPin, label: "Based in", value: site.location },
    { icon: Handshake, label: "Availability", value: "Open to new opportunities and collaborations" },
  ];
  const hasResume = Boolean(site.resumeUrl);

  return (
    <>
      {hasResume && (
        <div className="band alt">
          <div className="mx-auto max-w-3xl px-5 sm:px-8">
        {hasResume && (
          <section id="resume" aria-labelledby="resume-title" className="scroll-mt-24">
            <Reveal className="card card-hot flex h-full flex-col overflow-hidden p-7">
              <div aria-hidden className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-white/10 blur-2xl" />
              <div className="flex items-center gap-4">
                <span className="grid h-14 w-14 place-items-center rounded-2xl border border-white/40 bg-black/15">
                  <FileText className="h-7 w-7 text-white" aria-hidden />
                </span>
                <h2 id="resume-title" className="t-h3 text-white">
                  My Resume
                </h2>
              </div>
              <p className="mt-5 text-sm leading-relaxed text-white/85">
                Download my latest resume and learn more about my experience, skills and education.
              </p>

              {/* Preview area */}
              <div className="mt-6 flex flex-1 flex-col justify-center rounded-2xl border border-white/25 bg-black/25 p-5">
                <div aria-hidden className="space-y-2">
                  <div className="h-2.5 w-2/3 rounded bg-white/70" />
                  <div className="h-2 w-1/3 rounded bg-white/40" />
                  <div className="mt-4 h-1.5 w-full rounded bg-white/20" />
                  <div className="h-1.5 w-11/12 rounded bg-white/20" />
                  <div className="h-1.5 w-4/5 rounded bg-white/20" />
                </div>
                <p className="mt-4 text-[13px] font-medium text-white/80">
                  PDF · {site.name} · {site.role}
                </p>
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <a href={site.resumeUrl ?? undefined} download className="btn bg-black text-white hover:bg-black/80">
                  Download Resume <Download className="h-4 w-4" aria-hidden />
                </a>
                <a
                  href={site.resumeUrl ?? undefined}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn border border-white/50 text-white hover:bg-white/10"
                >
                  View <ExternalLink className="h-4 w-4" aria-hidden />
                </a>
              </div>
            </Reveal>
          </section>
        )}
          </div>
        </div>
      )}

      <section id="contact" aria-labelledby="contact-title" className="ct-ed scroll-mt-24">
        <div className="ct-frame">
          {/* Background: warm light and the architectural artwork from the approved reference */}
          <div aria-hidden className="ct-glow" />
          <div aria-hidden className="ct-streak" />
          <div aria-hidden className="ct-art">
            <Image src="/images/contact-architecture.webp" alt="" fill sizes="(min-width: 1200px) 46vw, 100vw" className="object-cover object-left-top" />
            <span className="ct-letter ct-letter-u">U</span>
            <span className="ct-letter ct-letter-m">M</span>
          </div>

          <div className="ct-label">
            <p className="ct-eyebrow"><span className="text-orange">/</span> Contact</p>
            <span aria-hidden className="ct-label-rule" />
          </div>
          <p className="ct-tag">Have a project in mind?</p>

          <h2 id="contact-title" className="ct-head">
            <span>Let&rsquo;s Work</span>
            <span className="text-orange">Together</span>
          </h2>

          <p className="ct-desc">Have a project in mind? Let&rsquo;s build something meaningful, modern and impactful together.</p>

          <ul className="ct-details" aria-label="Contact details">
            {contacts.map((c) => (
              <li key={c.label}>
                <c.icon className="ct-icon" aria-hidden />
                <a href={c.href} target={c.label === "Email" ? undefined : "_blank"} rel="noopener noreferrer">
                  <span className="sr-only">{c.label}: </span>
                  {c.value}
                </a>
              </li>
            ))}
            {facts.map((f) => (
              <li key={f.label}>
                <f.icon className="ct-icon" aria-hidden />
                <span>
                  <span className="sr-only">{f.label}: </span>
                  {f.value}
                </span>
              </li>
            ))}
          </ul>

          <div className="ct-panel">
            <ContactForm />
          </div>
        </div>
      </section>
    </>
  );
}
