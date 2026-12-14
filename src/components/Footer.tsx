import Link from "next/link";
import { ArrowRight, Mail } from "lucide-react";
import { FaGithub, FaLinkedinIn, FaUpwork } from "react-icons/fa6";
import FooterWordmark from "./footer/FooterWordmark";
import BackToTop from "./footer/BackToTop";
import { verifiedLinks } from "@/data/site";

/** Footer built to the Phase 6B reference, in the site's Anton + Manrope system. */
const nav = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "services", label: "Services" },
  { id: "projects", label: "Projects" },
  { id: "skills", label: "Skills" },
  { id: "contact", label: "Contact" },
];

export default function Footer({ onHome = true }: { onHome?: boolean }) {
  const href = (id: string) => (onHome ? `#${id}` : `/#${id}`);
  // Only verified links; Upwork appears once its URL is added.
  const social = [
    { label: "LinkedIn", url: verifiedLinks.linkedin, icon: FaLinkedinIn },
    { label: "GitHub", url: verifiedLinks.github, icon: FaGithub },
    { label: "Upwork", url: verifiedLinks.upwork, icon: FaUpwork },
  ].filter((s): s is { label: string; url: string; icon: typeof FaGithub } => Boolean(s.url));

  return (
    <footer className="fx-ed">
      <div className="fx-frame">
        <div aria-hidden className="fx-glow" />
        <img aria-hidden src="/images/footer-ridge.webp" alt="" loading="lazy" decoding="async" className="fx-band" />
        <span aria-hidden className="fx-rule fx-rule-mid" />

        <div className="fx-label">
          <p className="eyebrow">Let&rsquo;s connect</p>
          <span aria-hidden className="fx-label-rule" />
        </div>

        <h2 className="fx-head">
          <span>Have a project?</span>
          <span className="text-orange">Let&rsquo;s build it together.</span>
        </h2>
        <span aria-hidden className="fx-vrule" />

        <div className="fx-cta">
          <p className="fx-copy">
            I&rsquo;m open to new opportunities, collaborations and interesting projects. If you have an idea or a product in
            mind, let&rsquo;s talk.
          </p>
          <div className="fx-actions">
            <a href={href("contact")} className="fx-btn">
              Get in Touch <ArrowRight className="h-5 w-5" aria-hidden />
            </a>
            <a href={`mailto:${verifiedLinks.email}`} className="fx-mail" aria-label={`Email ${verifiedLinks.email}`} title={verifiedLinks.email}>
              <Mail className="h-6 w-6" aria-hidden />
            </a>
          </div>
        </div>

        <div className="fx-info">
          <div className="fx-brand">
            <Link href="/#home" className="fx-logo" aria-label="Umer.dev home">
              Umer.dev
            </Link>
            <span aria-hidden className="fx-slash" />
            <p className="fx-tagline">
              Full-Stack Developer
              <br />
              MERN <span className="fx-dot" aria-hidden>•</span> React <span className="fx-dot" aria-hidden>•</span> Next.js
            </p>
          </div>
          <nav aria-label="Footer" className="fx-col">
            <p className="fx-col-head">Navigation</p>
            <ul className="fx-nav">
              {nav.map((l) => (
                <li key={l.id}>
                  <a href={href(l.id)}>{l.label}</a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="fx-col">
            <p className="fx-col-head">Social</p>
            <ul className="fx-social">
              {social.map((s) => (
                <li key={s.label}>
                  <a href={s.url} target="_blank" rel="noopener noreferrer" aria-label={s.label} title={s.label}>
                    <s.icon className="h-6 w-6" aria-hidden />
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div className="fx-col fx-col-avail">
            <p className="fx-col-head">Availability</p>
            <p className="fx-avail">
              <span aria-hidden className="fx-live" /> Available for Work
            </p>
          </div>
        </div>

        <FooterWordmark />

        <div className="fx-bottom">
          <p>© {new Date().getFullYear()} Umer Azan. All rights reserved.</p>
          <BackToTop />
        </div>
      </div>
    </footer>
  );
}
