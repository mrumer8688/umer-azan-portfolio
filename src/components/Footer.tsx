import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Heart, Mail } from "lucide-react";
import { FaGithub, FaLinkedinIn } from "react-icons/fa6";
import { site } from "@/data/site";

/** Footer built to the Phase 6 reference: nav, "Let's build something great" call to action over the
 *  mountain artwork, four information columns and a bottom bar. */
const nav = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "projects", label: "Projects" },
  { id: "services", label: "Services" },
  { id: "skills", label: "Skills" },
  { id: "experience", label: "Journey" },
  { id: "contact", label: "Contact" },
];
const quick = nav.slice(0, 3);
// Service names as given in the approved footer design.
const services = ["Front-End Development", "UI Implementation", "Performance Optimization"];

function Brand() {
  return (
    <span className="ft-brand">
      Umer<span className="text-orange">.dev</span>
    </span>
  );
}

export default function Footer({ onHome = true }: { onHome?: boolean }) {
  const year = new Date().getFullYear();
  const href = (id: string) => (onHome ? `#${id}` : `/#${id}`);
  const gh = site.socials.find((s) => s.id === "github")?.url ?? null;
  const li = site.socials.find((s) => s.id === "linkedin")?.url ?? null;
  // Only real links. Email falls back to the contact form until an address is set.
  const connect = [
    gh && { label: "GitHub", href: gh, icon: FaGithub, external: true },
    li && { label: "LinkedIn", href: li, icon: FaLinkedinIn, external: true },
    site.email
      ? { label: "Email", href: `mailto:${site.email}`, icon: Mail, external: false }
      : { label: "Send a message", href: href("contact"), icon: Mail, external: false },
  ].filter(Boolean) as { label: string; href: string; icon: typeof Mail; external: boolean }[];

  return (
    <footer className="ft-ed">
      <div className="ft-frame">
        <div aria-hidden className="ft-glow" />
        <div aria-hidden className="ft-art">
          <Image src="/images/footer-sky.webp" alt="" fill sizes="(min-width: 1200px) 62vw, 100vw" className="object-cover object-left-top" />
          <span className="ft-letter">U</span>
          <Image src="/images/footer-mountain.webp" alt="" fill sizes="(min-width: 1200px) 62vw, 100vw" className="object-cover object-left-top" />
        </div>

        <div className="ft-top">
          <Link href="/#home" aria-label="Umer.dev home" className="ft-logo">
            <Brand />
          </Link>
          <nav aria-label="Footer">
            <ul className="ft-nav">
              {nav.map((l) => (
                <li key={l.id}>
                  <a href={href(l.id)}>{l.label}</a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="ft-cta">
          <div className="ft-label">
            <p className="ct-eyebrow"><span className="text-orange">/</span> Ready to build?</p>
            <span aria-hidden className="ct-label-rule" />
          </div>
          <h2 className="ft-head">
            <span>Let&rsquo;s Build</span>
            <span>Something</span>
            <span className="ft-great text-orange">Great</span>
          </h2>
          <p className="ft-desc">From idea to deployment — I help turn your vision into modern, scalable and real-world web solutions.</p>
          <a href={href("contact")} className="ft-btn">
            Get in Touch <ArrowUpRight className="h-5 w-5" aria-hidden />
          </a>
        </div>

        <div className="ft-info">
          <div className="ft-col ft-col-brand">
            <Brand />
            <p>Front-End Developer<br />&amp; UI Implementer</p>
          </div>
          <div className="ft-col">
            <p className="ft-col-head">Quick Links</p>
            <ul>
              {quick.map((l) => (
                <li key={l.id}><a href={href(l.id)}>{l.label}</a></li>
              ))}
            </ul>
          </div>
          <div className="ft-col">
            <p className="ft-col-head">Services</p>
            <ul>
              {services.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </div>
          <div className="ft-col ft-col-connect">
            <p className="ft-col-head">Let&rsquo;s Connect</p>
            <ul className="ft-icons">
              {connect.map((c) => (
                <li key={c.label}>
                  <a href={c.href} aria-label={c.label} title={c.label} {...(c.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                    <c.icon className="h-6 w-6" aria-hidden />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="ft-bottom">
          <p>© {year} Umer.dev. All rights reserved.</p>
          <p className="ft-built">
            Built with <Heart className="h-4 w-4 fill-orange text-orange" aria-hidden /><span className="sr-only">love</span> React &amp; Next.js
          </p>
        </div>
      </div>
    </footer>
  );
}
