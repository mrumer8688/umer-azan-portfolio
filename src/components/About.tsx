import { Fragment } from "react";
import { ArrowUpRight, Bot, CodeXml, Layers } from "lucide-react";
import Reveal from "./Reveal";
import SectionLabel from "./editorial/SectionLabel";
import { education, experience, focusAreas, site } from "@/data/site";

const cards = [
  { n: "01", icon: CodeXml, title: "Front-End Focus", text: "Interfaces built with HTML5, CSS3, JavaScript, React.js, Next.js and Tailwind CSS." },
  { n: "02", icon: Layers, title: "MERN Stack", text: "Full-stack web applications with MongoDB, Mongoose, Express.js, React.js and Node.js.", hot: true },
  { n: "03", icon: Bot, title: "AI-Assisted Development", text: "Prompt engineering and agentic AI development as part of how I build for the web." },
];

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
    <section id="about" aria-labelledby="about-title" className="band alt about-ed">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionLabel label="About me" tag="Who I am" />

        <div className="about-top">
          <Reveal className="about-head-wrap">
            <h2 id="about-title" className="about-head">
              <span>Developer</span>
              <span>With</span>
              <span className="text-orange">Purpose.</span>
            </h2>
          </Reveal>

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
            <dl className="about-facts">
              {facts.map((f) => (
                <div key={f.k} className="about-fact">
                  <dt>{f.k}</dt>
                  <dd>{f.v}</dd>
                </div>
              ))}
            </dl>
            <ul className="mt-8 flex flex-wrap gap-2" aria-label="Focus areas">
              {focusAreas.map((f) => (
                <li key={f} className="chip">
                  {f}
                </li>
              ))}
            </ul>
          </Reveal>

          <div className="about-cards">
            {cards.map((c, i) => (
              <Reveal key={c.n} delay={0.12 * i} y={60} className={`about-card-slot slot-${i + 1}`}>
                <article className={`about-card ${c.hot ? "is-hot" : ""}`}>
                  <div className="flex items-start justify-between gap-4">
                    <c.icon className="about-card-icon h-8 w-8" strokeWidth={1.8} aria-hidden />
                    {/* Decorative number drawn as CSS content, so it is not read out */}
                    <span aria-hidden data-n={c.n} className="deco-num about-card-num" />
                  </div>
                  <h3 className="about-card-title">
                    <Whole text={c.title} />
                  </h3>
                  <p className="about-card-text">{c.text}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
