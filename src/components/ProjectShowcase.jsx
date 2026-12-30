import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import Depth from "./Depth";
import Reveal from "./Reveal";
import ProjectDeck from "./ProjectDeck";
import ProjectLinks from "./ProjectLinks";
import SectionLabel from "./editorial/SectionLabel";
import { projects } from "@/data/site";

const pad = (n) => String(n).padStart(2, "0");

/**
 * Each project is one large card with its own colour and artwork:
 *  - ShipFlow: burgundy, real screenshots of its tracking and sea freight pages.
 *  - Apex Velocity: graphite, real screenshots of its home page and gallery.
 *    (All captured at 2x from the public repos, so they stay sharp on high-density screens.)
 *  - VELMONT: navy-black/amber, real Pakistani and European collection imagery from the store.
 *  - Rankify: cream, purely typographic (its intended scope). No invented screens or numbers.
 */
const identity = {
  shipflow: {
    theme: "is-burgundy",
    tagline: "Global logistics platform",
    meta: "Front-End Developer / Project Lead · Solo project",
    back: "/images/projects/shipflow-sea-freight.webp",
    shot: "/images/projects/shipflow-tracking.webp",
  },
  "apex-velocity": {
    theme: "is-graphite",
    tagline: "Automotive showcase web app",
    back: "/images/projects/apex-velocity-gallery.webp",
    shot: "/images/projects/apex-velocity-home.webp",
  },
  velmont: {
    theme: "is-navy",
    tagline: "Luxury fashion e-commerce",
    meta: "Front-End Developer · Solo project",
    back: "/images/projects/velmont-flatlay.svg",
    shot: "/images/projects/velmont-flatlay.svg",
  },
  rankify: { theme: "is-cream", tagline: "SEO management platform concept", meta: "Full-Stack Developer · Solo project · SaaS concept" },
};

function Art({ p, id }) {
  if (p.slug === "velmont") {
    return (
      <span className="pd-single">
        <Image src="/images/projects/velmont-flatlay.svg" alt="VELMONT luxury fashion e-commerce" fill quality={90} sizes="(min-width: 1024px) 50vw, 90vw" className="object-contain object-center" />
      </span>
    );
  }
  if (id.shot) {
    return (
      <>
        <span className="pd-screen pd-back">
          <Image src={id.back} alt="" fill quality={90} sizes="(min-width: 1024px) 45vw, 85vw" className="object-cover object-top" />
        </span>
        <span className="pd-screen pd-shot">
          <Image src={id.shot} alt="" fill quality={90} sizes="(min-width: 1024px) 45vw, 85vw" className="object-cover object-top" />
        </span>
      </>
    );
  }
  return (
    <span className="pd-scope">
      <span className="pd-scope-label">Intended scope</span>
      {(p.plannedScope ?? []).slice(0, 6).map((x) => (
        <span key={x} className="pd-scope-item">{x}</span>
      ))}
    </span>
  );
}

export default function ProjectShowcase() {
  return (
    <section id="projects" aria-labelledby="projects-title" className="band lit ps-ed overflow-hidden">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionLabel label="Featured projects" tag="Selected work" />
        <div className="ps-top">
          <Depth preset="flip" items=".ps-head > span" className="ps-head-wrap" step={80}>
            <h2 id="projects-title" className="ps-head">
              <span>Selected Work</span>
              <span>That Showcases</span>
              <span className="text-orange">My Skills.</span>
            </h2>
          </Depth>
          <Reveal delay={0.1}>
            <Link href="/projects" className="btn btn-ghost">
              View All Projects <ArrowUpRight className="h-4 w-4" aria-hidden />
            </Link>
          </Reveal>
        </div>

        <ProjectDeck count={projects.length}>
          <ol className="pd-list" aria-label="Featured projects">
            {projects.map((p, i) => {
              const id = identity[p.slug] ?? { theme: "is-graphite", tagline: "" };
              const href = p.caseStudyUrl ?? `/projects/${p.slug}`;
              return (
                <li key={p.slug} className={`pd-card ${id.theme} ${p.slug === "velmont" ? "is-velmont" : ""}`} style={{ "--i": i }}>
                  <div className="pd-tab" aria-hidden>
                    <span className="pd-tab-name">{p.name}</span>
                    <span className="pd-tab-tag">{pad(i + 1)} · {id.tagline}</span>
                  </div>
                  <article aria-labelledby={`ps-${p.slug}`} className="pd-body">
                    <div className="pd-text">
                      <div>
                        <div className="ps-meta">
                          <span className="pd-num">{pad(i + 1)}</span>
                          <span aria-hidden className="ps-meta-rule" />
                          <span>{id.meta ?? [p.role, p.projectType].filter(Boolean).join(" · ")}</span>
                        </div>
                        <h3 id={`ps-${p.slug}`} className="pd-name" style={{ "--len": Math.max(...p.name.split(" ").map((w) => w.length)) }}>
                          <Link href={href}>{p.name}</Link>
                        </h3>
                      </div>
                      <div>
                        <p className="pd-summary">{p.summary}</p>
                        {p.slug === "velmont" && (
                          <ul className="pd-detail">
                            <li>Pakistani + European collections · 191 pieces · 14 categories</li>
                            <li>Shop, cart, wishlist, search &amp; filters · USD/PKR · Urdu · Dark mode</li>
                            <li>Gift Cards, FAQ &amp; Contact · Demo checkout · Front-End Developer</li>
                          </ul>
                        )}
                        <ul className="pd-tags" aria-label="Technologies">
                          {p.verified ? (
                            p.tags.map((t) => (
                              <li key={t} className="chip">{t}</li>
                            ))
                          ) : (
                            <li className="chip border-dashed">Tech stack pending verification</li>
                          )}
                        </ul>
                        <div className="pd-links">
                          <ProjectLinks project={p} />
                          <Link href={href} className="btn btn-ghost !min-h-[44px] sm:!min-h-[38px] !px-3.5 !text-[0.8rem]">
                            Case Study <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                            <span className="sr-only">: {p.name}</span>
                          </Link>
                        </div>
                      </div>
                    </div>
                    <Link href={href} tabIndex={-1} aria-hidden className="pd-art">
                      <Art p={p} id={id} />
                    </Link>
                  </article>
                </li>
              );
            })}
          </ol>
        </ProjectDeck>
      </div>
    </section>
  );
}
