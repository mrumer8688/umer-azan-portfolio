import Depth from "./Depth";
import FooterWordmark from "./footer/FooterWordmark";

/**
 * Footer built to the Phase 6 Footer reference, in the site's Anton + Manrope system.
 * No contact details or social links here: those live only in the Contact section.
 */
const quickLinks = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "projects", label: "Projects" },
  { id: "services", label: "Services" },
  { id: "contact", label: "Contact" },
];
// Same titles as the three cards in the Services section (keep the two in step).
const serviceList = ["Front-End Development", "Web Application Development", "Full-Stack Development (MERN)"];
// From package.json: next, react, tailwindcss.
const builtWith = ["Next.js", "React", "Tailwind"];

export default function Footer({ onHome = true }: { onHome?: boolean }) {
  const href = (id: string) => (onHome ? `#${id}` : `/#${id}`);

  return (
    <footer className="fo-ed">
      <div className="fo-wrap">
        <div className="fo-top">
          <div className="fo-intro">
            <p className="cx-label">
              <span className="cx-num">04</span>
              <span aria-hidden className="cx-dash" />
              Contact
            </p>
            <Depth preset="flip" items=".fo-head > span" step={80}>
              <h2 className="fo-head">
                <span>Let&rsquo;s Build</span>
                <span>Something</span>
                <span className="text-orange">Great.</span>
              </h2>
            </Depth>
            <p className="fo-copy">Have an idea or project in mind? Let&rsquo;s talk and turn it into reality.</p>
          </div>

          <nav aria-label="Footer" className="fo-col">
            <p className="fo-col-head">Quick Links</p>
            <ul className="fo-list">
              {quickLinks.map((l) => (
                <li key={l.id}>
                  <a href={href(l.id)}>{l.label}</a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="fo-col">
            <p className="fo-col-head">Services</p>
            <ul className="fo-list">
              {serviceList.map((s) => (
                <li key={s}>
                  <a href={href("services")}>{s}</a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="fo-bottom">
          <p className="fo-copyright">© {new Date().getFullYear()} Umer Azan. All rights reserved.</p>
          <p className="fo-brand">Umer.Azan</p>
          <p className="fo-built">
            Built with{" "}
            {builtWith.map((t, i) => (
              <span key={t}>
                {i > 0 && (
                  <span aria-hidden className="fo-x">
                    {" "}
                    ×{" "}
                  </span>
                )}
                {i > 0 && <span className="sr-only">, </span>}
                {t}
              </span>
            ))}
          </p>
        </div>
      </div>

      <FooterWordmark />
    </footer>
  );
}
