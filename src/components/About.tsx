import { Fragment } from "react";
import { ArrowUpRight } from "lucide-react";
import AboutCards from "./AboutCards";
import Depth from "./Depth";
import Reveal from "./Reveal";
import SectionLabel from "./editorial/SectionLabel";
import { education, experience, focusAreas, site } from "@/data/site";


/** Keeps each word whole, so FRONT-END never breaks at the hyphen. */
function Whole({ text }: { text: string }) {
  return (
    <>
      {text.split(" ").map((w, i) => (
        <Fragment key={i}>
          {i > 0 && " "}
          <span className="whitespace-nowrap">{w}</span>
        </Fragment>
      ))}
    </>
  );
}

export default function About() {
  const job = experience[0];
  const study = education[0];
  // Every fact below comes from site.ts: nothing here is invented.
  const facts = [
    { k: "Current role", v: `${job.role}, ${job.company}` },
    { k: "Based in", v: site.location },
    { k: "Since", v: job.period.split("–")[0].trim() },
    { k: "Education", v: `BS Physics, ${study.institution}` },
  ];

  return (
    <section id="about" aria-labelledby="about-title" className="band alt about-ed" data-scene>
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionLabel label="About me" tag="Who I am" />

        <div className="about-top">
          <Depth sceneHead preset="flip" items=".about-head > span" className="about-head-wrap" step={90}>
            <h2 id="about-title" data-scene-head className="about-head">
              <span>Developer</span>
              <span>With</span>
              <span className="text-orange">Purpose.</span>
            </h2>
          </Depth>

          <Reveal delay={0.1} className="about-intro">
            <p className="about-lead">
              I&apos;m {site.name}, a <Whole text={job.role} /> at {job.company} in <Whole text={site.location} />.
            </p>
            <p className="mt-5 text-base leading-relaxed text-muted">
              I build responsive, user-friendly web applications with React.js and Next.js, and full-stack features with
              the MERN stack: MongoDB, Express.js, React.js and Node.js. I also work with AI-assisted and agentic AI
              development.
            </p>
            <a
              href="#experience"
              className="mt-7 inline-flex min-h-11 items-center gap-2 border-b-2 border-orange pb-1 text-sm font-semibold uppercase tracking-[0.14em] text-cream transition hover:gap-3"
            >
              More About Me <ArrowUpRight className="h-4 w-4 text-orange" aria-hidden />
            </a>
          </Reveal>
        </div>

        <div className="about-bottom">
          <Reveal className="about-side">
            <Depth preset="swing" items=".about-fact" step={45}>
            <dl className="about-facts">
              {facts.map((f) => (
                <div key={f.k} className="about-fact">
                  <dt>{f.k}</dt>
                  <dd>{f.v}</dd>
                </div>
              ))}
            </dl>
            </Depth>
            <ul className="mt-8 flex flex-wrap gap-2" aria-label="Focus areas">
              {focusAreas.map((f) => (
                <li key={f} className="chip">
                  {f}
                </li>
              ))}
            </ul>
          </Reveal>

          <AboutCards />
        </div>
      </div>
    </section>
  );
}
