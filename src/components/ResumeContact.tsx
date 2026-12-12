import { Download, ExternalLink, FileText, Mail } from "lucide-react";
import { FaGithub, FaLinkedinIn } from "react-icons/fa6";
import ContactForm from "./ContactForm";
import Reveal from "./Reveal";
import { site } from "@/data/site";

/** Resume (10) and Contact (11): separate sections side by side, as in the reference. */
export default function ResumeContact() {
  const gh = site.socials.find((s) => s.id === "github")?.url ?? null;
  const li = site.socials.find((s) => s.id === "linkedin")?.url ?? null;
  const contacts = [
    { icon: Mail, label: "Email", value: site.email, href: site.email ? `mailto:${site.email}` : null },
    { icon: FaGithub, label: "GitHub", value: gh?.replace(/^https?:\/\/(www\.)?/, ""), href: gh },
    { icon: FaLinkedinIn, label: "LinkedIn", value: li?.replace(/^https?:\/\/(www\.)?/, ""), href: li },
  ];

  return (
    <div className="band alt glow-left">
      <div className="mx-auto grid max-w-7xl gap-6 px-5 sm:px-8 lg:grid-cols-[0.85fr_2.15fr] lg:gap-8">
        {/* Resume */}
        <section id="resume" aria-labelledby="resume-title" className="scroll-mt-24">
          <Reveal className="card card-hot flex h-full flex-col overflow-hidden p-7">
            <div aria-hidden className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-white/10 blur-2xl" />
            <div className="flex items-center gap-4">
              <span className="grid h-14 w-14 place-items-center rounded-2xl border border-white/40 bg-black/15">
                <FileText className="h-7 w-7 text-white" aria-hidden />
              </span>
              <h2 id="resume-title" className="text-2xl font-bold text-white">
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
              <p className="mt-4 text-xs font-medium text-white/80">
                {site.resumeUrl ? "PDF · Umer Azan · Front-End Developer" : "Updated CV coming soon"}
              </p>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              {site.resumeUrl ? (
                <>
                  <a href={site.resumeUrl} download className="btn bg-black text-white hover:bg-black/80">
                    Download Resume <Download className="h-4 w-4" aria-hidden />
                  </a>
                  <a href={site.resumeUrl} target="_blank" rel="noopener noreferrer" className="btn border border-white/50 text-white hover:bg-white/10">
                    View <ExternalLink className="h-4 w-4" aria-hidden />
                  </a>
                </>
              ) : (
                <span aria-disabled="true" className="btn cursor-not-allowed bg-black/60 text-white/80">
                  Resume coming soon <Download className="h-4 w-4" aria-hidden />
                </span>
              )}
            </div>
          </Reveal>
        </section>

        {/* Contact */}
        <section id="contact" aria-labelledby="contact-title" className="scroll-mt-24">
          <Reveal delay={0.1} className="card grid h-full gap-10 p-7 sm:p-9 md:grid-cols-[0.8fr_1.2fr]">
            <div>
              <p className="eyebrow">Let&apos;s work together</p>
              <h2 id="contact-title" className="mt-4 text-[clamp(2rem,3.6vw,2.6rem)] font-bold leading-[1.08] tracking-tight text-white">
                Have a Project <span className="text-grad">in Mind?</span>
              </h2>
              <p className="mt-4 text-[15px] leading-relaxed text-muted">
                I&apos;m always open to new opportunities and collaborations.
              </p>
              <ul className="mt-7 space-y-3.5">
                {contacts.map((c) => (
                  <li key={c.label} className="flex items-center gap-3">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/[0.04] text-brand">
                      <c.icon className="h-[18px] w-[18px]" aria-hidden />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-xs text-white/50">{c.label}</span>
                      {c.href && c.value ? (
                        <a
                          href={c.href}
                          target={c.label === "Email" ? undefined : "_blank"}
                          rel="noopener noreferrer"
                          className="block truncate text-sm font-medium text-white hover:text-brand"
                        >
                          {c.value}
                        </a>
                      ) : (
                        <span className="block text-sm text-white/40">Coming soon</span>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            <ContactForm />
          </Reveal>
        </section>
      </div>
    </div>
  );
}
