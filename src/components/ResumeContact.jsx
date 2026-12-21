import { Download, ExternalLink, FileText } from "lucide-react";
import { FaGithub, FaLinkedinIn } from "react-icons/fa6";
import { MdOutlineMail } from "react-icons/md";
import Depth from "./Depth";
import ContactForm from "./ContactForm";
import ContactScene from "./ContactScene";
import Reveal from "./Reveal";
import { site, verifiedLinks } from "@/data/site";

/** Resume (shown only once a CV is set) and the Contact section, built to the Phase 6 Contact reference. */
export default function ResumeContact() {
  // Only the three verified links, shown as icon buttons (no addresses or usernames on screen).
  const links = [
    { label: "Send me an email", href: `mailto:${verifiedLinks.email}`, icon: MdOutlineMail, external: false },
    { label: "LinkedIn profile (opens in a new tab)", href: verifiedLinks.linkedin, icon: FaLinkedinIn, external: true },
    { label: "GitHub profile (opens in a new tab)", href: verifiedLinks.github, icon: FaGithub, external: true },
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

      <section id="contact" aria-labelledby="contact-title" className="band cx-ed scroll-mt-24">
        <ContactScene>
        <div className="cx-wrap">
          <div className="cx-intro">
            <p className="cx-label">
              <span className="cx-num">04</span>
              <span aria-hidden className="cx-dash" />
              Contact
            </p>
            <Depth preset="flip" items=".cx-head > span" step={90}>
              <h2 id="contact-title" className="cx-head">
                <span>Let&rsquo;s</span>
                <span className="text-orange">Connect.</span>
              </h2>
            </Depth>
            <p className="cx-copy">
              Have a project, idea or opportunity in mind? Let&rsquo;s talk and build something great together.
            </p>
            <Depth preset="swing" items=".cx-icon" step={40}>
            <ul className="cx-icons" aria-label="Contact links">
              {links.map((l) => (
                <li key={l.label}>
                  <a
                    href={l.href}
                    aria-label={l.label}
                    {...(l.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    className="cx-icon"
                  >
                    <l.icon aria-hidden />
                  </a>
                </li>
              ))}
            </ul>
            </Depth>
          </div>

          <Depth preset="hinge" items=".cx-panel" own className="min-w-0">
          <div className="cx-panel">
            <span aria-hidden className="cx-stripe cx-stripe-1" />
            <span aria-hidden className="cx-stripe cx-stripe-2" />
            <h3 className="cx-panel-head">Send a Message</h3>
            <ContactForm />
          </div>
          </Depth>
        </div>
        </ContactScene>
      </section>
    </>
  );
}
