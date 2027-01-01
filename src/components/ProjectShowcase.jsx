import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import Depth from "./Depth";
import Reveal from "./Reveal";
import ProjectGallery from "./ProjectGallery";
import ProjectLinks from "./ProjectLinks";
import SectionLabel from "./editorial/SectionLabel";
import { projects } from "@/data/site";

const pad = (n) => String(n).padStart(2, "0");

/**
 * Each project is a picture on a gallery wall with its text beside it:
 *  - ShipFlow, Apex Velocity, Rankify: real screenshots, captured at 2x so they stay sharp.
 *  - VELMONT: its flat-lay artwork, shown whole.
 */
const identity = {
  shipflow: { meta: "Front-End Developer / Project Lead · Solo project", shot: "/images/projects/shipflow-hd.webp", ratio: "2400 / 1338" },
  velmont: { meta: "Front-End Developer · Solo project", shot: "/images/projects/velmont-hd.webp", ratio: "1600 / 1067" },
  "apex-velocity": { shot: "/images/projects/apex-velocity-hd.webp" },
  rankify: { meta: "Full-Stack Developer · Solo project", shot: "/images/projects/rankify-hd.webp" },
};

function Picture({ id }) {
  return (
    <span className="pg-frame">
      <span className="pg-pic" style={{ "--ar": id.ratio }}>
        <Image src={id.shot} alt="" fill quality={90} sizes="(min-width: 1024px) 62vw, 92vw" className="object-cover object-top" />
      </span>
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
      </div>

      <ProjectGallery count={projects.length}>
        <ol className="pg-list" aria-label="Featured projects">
          {projects.map((p, i) => {
            const id = identity[p.slug] ?? {};
            const href = p.caseStudyUrl ?? `/projects/${p.slug}`;
            return (
              <li key={p.slug} data-i={i} className={`pg-item ${i % 2 ? "is-right" : ""}`}>
                <div className="pg-in">
                  <a href={href} tabIndex={-1} aria-hidden className="pg-art">
                    <Picture id={id} />
                  </a>
                  <article aria-labelledby={`ps-${p.slug}`} className="pg-label">
                    <span className="pg-num">{pad(i + 1)}</span>
                    <h3 id={`ps-${p.slug}`} className="pg-name">
                      <a href={href}>{p.name}</a>
                    </h3>
                    <p className="pg-summary">{p.summary}</p>
                    {p.slug === "velmont" && (
                      <ul className="pg-detail">
                        <li>Pakistani + European collections · 191 pieces · 14 categories</li>
                        <li>Shop, cart, wishlist, search &amp; filters · USD/PKR · Urdu · Dark mode</li>
                        <li>Gift Cards, FAQ &amp; Contact · Demo checkout</li>
                      </ul>
                    )}
                    <p className="pg-meta">{id.meta ?? [p.role, p.projectType].filter(Boolean).join(" · ")}</p>
                    <ul className="pg-tags" aria-label="Technologies">
                      {p.verified ? (
                        p.tags.map((t) => (
                          <li key={t} className="chip">{t}</li>
                        ))
                      ) : (
                        <li className="chip border-dashed">Tech stack pending verification</li>
                      )}
                    </ul>
                    <div className="pg-links">
                      <ProjectLinks project={p} />
                      <a href={href} className="btn btn-ghost !min-h-[44px] sm:!min-h-[38px] !px-3.5 !text-[0.8rem]">
                        Case Study <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                        <span className="sr-only">: {p.name}</span>
                      </a>
                    </div>
                  </article>
                </div>
              </li>
            );
          })}
        </ol>
        {projects.map((p, i) => (
          <div key={p.slug} data-i={i} aria-hidden className={`pg-mirror ${i % 2 ? "is-right" : ""}`}>
            <div className="pg-in">
              <Picture id={identity[p.slug] ?? {}} />
            </div>
          </div>
        ))}
      </ProjectGallery>
    </section>
  );
}
