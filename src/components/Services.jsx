"use client";

import { Fragment } from "react";
import { ArrowUpRight, AppWindow, CodeXml, ServerCog } from "lucide-react";
import Depth from "./Depth";
import CardDeck from "./CardDeck";
import Reveal from "./Reveal";
import SectionLabel from "./editorial/SectionLabel";
import { prefillSubject } from "@/lib/prefill";

const services = [
  {
    icon: CodeXml,
    title: "Front-End Development",
    text: "Responsive, user-friendly interfaces built with React.js, Next.js and Tailwind CSS, organised into reusable components.",
    stack: ["React.js", "Next.js", "Tailwind CSS"],
  },
  {
    icon: AppWindow,
    title: "Web Application Development",
    text: "Interactive web applications in React.js and Next.js, from page structure and routing to forms and API integration.",
    stack: ["React.js", "Next.js", "API Integration"],
  },
  {
    icon: ServerCog,
    title: "Full-Stack Development",
    text: "Complete MERN applications: MongoDB and Mongoose data, Node.js and Express.js APIs, and a React.js front end.",
    stack: ["MongoDB", "Express.js", "React.js", "Node.js"],
  },
];

function Whole({ text }) {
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

export default function Services() {
  return (
    <section id="services" aria-labelledby="services-title" className="band svc-ed">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionLabel label="Services" tag="What I do" />

        <div className="svc-top">
          <Depth sceneHead preset="flip" items=".svc-head > span" className="svc-head-wrap" step={90}>
            <h2 id="services-title" data-scene-head className="svc-head">
              <span>What I Can Do</span>
              <span className="text-orange">For You.</span>
            </h2>
          </Depth>
          <Reveal delay={0.1} className="svc-intro">
            <p>Front-End and full-stack web development with React.js, Next.js and the MERN stack.</p>
          </Reveal>
        </div>

        <CardDeck items=".svc-card" order={[0, 1, 2]} priority={70}>
        <ol className="svc-grid" aria-label="Services">
          {services.map((s, i) => (
            <li key={s.title} className={`svc-slot svc-slot-${i + 1}`}>
                <a
                  href="#contact"
                  onClick={() => prefillSubject(`${s.title} enquiry`)}
                  className={`svc-card group ${i === 0 ? "is-hot" : ""}`}
                >
                  <span aria-hidden data-n={String(i + 1).padStart(2, "0")} className="deco-num svc-num" />
                  <div className="svc-body">
                    <div className="flex items-center justify-between gap-4">
                      <s.icon className="svc-icon h-8 w-8" strokeWidth={1.8} aria-hidden />
                      <span className="svc-arrow" aria-hidden>
                        <ArrowUpRight className="h-5 w-5" />
                      </span>
                    </div>
                    <h3 className="svc-title">
                      <Whole text={s.title} />
                      <span className="sr-only">: start a project enquiry</span>
                    </h3>
                    <p className="svc-text">{s.text}</p>
                    <ul className="svc-stack" aria-label={`${s.title} technologies`}>
                      {s.stack.map((t) => (
                        <li key={t}>{t}</li>
                      ))}
                    </ul>
                  </div>
                </a>
            </li>
          ))}
        </ol>
        </CardDeck>
      </div>
    </section>
  );
}
