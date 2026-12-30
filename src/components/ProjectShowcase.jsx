import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import Depth from "./Depth";
import Reveal from "./Reveal";
import ProjectsTrack from "./ProjectsTrack";
import ProjectLinks from "./ProjectLinks";
import SectionLabel from "./editorial/SectionLabel";
import { projects } from "@/data/site";

const pad = (n) => String(n).padStart(2, "0");

/**
 * Each project gets its own look inside the same system:
 *  - Apex Velocity: dark stage with real screenshots of the running app.
 *  - ShipFlow: dark stage with its Burgundy + Gold cover artwork.
 *  - Rankify: cream panel with a rising-steps motif.
 * The Rankify panel is purely typographic: no invented screens or numbers.
 */
const identity = {
  shipflow: { theme: "is-dark", tagline: "Global logistics platform" },
  "apex-velocity": { theme: "is-dark", tagline: "Automotive showcase web app" },
  rankify: { theme: "is-cream", tagline: "SEO management platform concept" },
};

function Preview({ p }) {
  const id = identity[p.slug] ?? { theme: "is-dark", tagline: "" };
  if (p.shots && p.shots.length > 0) {
    return (
      <div className={`ps-stage ${id.theme}`}>
        <div className="ps-frame ps-frame-main">
          <span className="ps-bar" aria-hidden>
            <i /> <i /> <i />
          </span>
          <div className="relative aspect-[16/10]">
            <Image src={p.shots[0]} alt={`${p.name} home page`} fill sizes="(min-width: 1024px) 50vw, 90vw" className="object-cover object-top" />
          </div>
        </div>
        {p.shots[1] && (
          <div className="ps-frame ps-frame-sub">
            <div className="relative aspect-[16/10]">
              <Image src={p.shots[1]} alt={`${p.name}, performance figures and booking section`} fill loading="eager" sizes="(min-width: 1024px) 24vw, 45vw" className="object-cover object-top" />
            </div>
          </div>
        )}
      </div>
    );
  }
  return (
    <div className={`ps-stage ${id.theme}`} aria-hidden>
      <span className="ps-motif" />
      <span className="ps-tagline">{p.name}</span>
      <span className="ps-word">{id.tagline}</span>
    </div>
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

        <ProjectsTrack count={projects.length}>
        <Depth preset="turn" items=".ps-visual">
        <Depth preset="flip" items=".ps-name" own>
        <ol className="ps-list" aria-label="Featured projects">
          {projects.map((p, i) => (
            <li key={p.slug} className={`ps-item ${i % 2 === 1 ? "is-flip" : ""}`}>
              <article aria-labelledby={`ps-${p.slug}`}>
                <div className="ps-meta">
                  <span className="text-orange">{pad(i + 1)}</span>
                  <span aria-hidden className="ps-meta-rule" />
                  <span>
                    {[p.role, p.projectType].filter(Boolean).join(" · ")}
                  </span>
                </div>
                <div className="ps-name-wrap">
                  <h3 id={`ps-${p.slug}`} className="ps-name" style={{ "--len": Math.max(...p.name.split(" ").map((w) => w.length)), "--full": p.name.length }}>
                    <Link href={p.caseStudyUrl ?? `/projects/${p.slug}`} className="hover:text-orange">
                      {p.name}
                    </Link>
                  </h3>
                </div>
                <div className="ps-row">
                  <div className="ps-visual" data-gl-mobile={p.slug === "apex-velocity" ? "/images/projects/apex-velocity-mobile.webp" : undefined}>
                    <Link href={p.caseStudyUrl ?? `/projects/${p.slug}`} tabIndex={-1} aria-hidden className="block">
                      <Preview p={p} />
                    </Link>
                  </div>
                  <Reveal delay={0.12} className="ps-info">
                    <p className="ps-summary">{p.summary}</p>
                    <ul className="mt-6 flex flex-wrap gap-2" aria-label="Technologies">
                      {p.verified ? (
                        p.tags.map((t) => (
                          <li key={t} className="chip">
                            {t}
                          </li>
                        ))
                      ) : (
                        <li className="chip border-dashed !text-cream/70">Tech stack pending verification</li>
                      )}
                    </ul>
                    <div className="mt-8 flex flex-wrap gap-2.5">
                      <ProjectLinks project={p} />
                      <Link href={p.caseStudyUrl ?? `/projects/${p.slug}`} className="btn btn-ghost !min-h-[44px] sm:!min-h-[38px] !px-3.5 !text-[0.8rem]">
                        Case Study <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                        <span className="sr-only">: {p.name}</span>
                      </Link>
                    </div>
                  </Reveal>
                </div>
              </article>
            </li>
          ))}
        </ol>
        </Depth>
        </Depth>
        </ProjectsTrack>
      </div>
    </section>
  );
}
