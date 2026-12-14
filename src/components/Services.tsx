"use client";

import { ArrowUpRight, AppWindow, CodeXml, ServerCog } from "lucide-react";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";
import { prefillSubject } from "@/lib/prefill";
import Words from "./editorial/Words";

const services = [
  {
    icon: CodeXml,
    title: "Front-End Development",
    text: "Responsive, user-friendly interfaces built with React.js, Next.js and Tailwind CSS, organised into reusable components.",
    hot: true,
  },
  {
    icon: AppWindow,
    title: "Web Application Development",
    text: "Interactive web applications in React.js and Next.js, from page structure and routing to forms and API integration.",
  },
  {
    icon: ServerCog,
    title: "Full-Stack Development",
    text: "Complete MERN applications: MongoDB and Mongoose data, Node.js and Express.js APIs, and a React.js front end.",
  },
];

export default function Services() {
  return (
    <section id="services" aria-labelledby="services-title" className="band">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-[0.9fr_1.6fr] lg:items-center lg:gap-14">
        <SectionHeading
          id="services-title"
          eyebrow="Services"
          title="What I Can Do"
          highlight="For You."
          text="Front-End and full-stack web development with React.js, Next.js and the MERN stack."
        />
        <div className="grid gap-5 sm:grid-cols-3">
          {services.map((s, i) => (
            <Reveal key={s.title} delay={0.12 * i} direction="horizontal" y={80} className="h-full">
              <a
                href="#contact"
                onClick={() => prefillSubject(`${s.title} enquiry`)}
                className={`card card-hover group flex h-full flex-col p-6 sm:min-h-[16rem] ${s.hot ? "card-hot" : ""}`}
              >
                <div className="flex items-start justify-between">
                  <s.icon className={`h-9 w-9 ${s.hot ? "text-black/80" : "text-brand"}`} strokeWidth={1.8} aria-hidden />
                  <span
                    className={`grid h-10 w-10 place-items-center rounded-full border transition group-hover:rotate-45 ${
                      s.hot ? "border-white/60 bg-black/20 text-white" : "border-white/20 text-white group-hover:border-brand group-hover:bg-brand group-hover:text-black"
                    }`}
                    aria-hidden
                  >
                    <ArrowUpRight className="h-4.5 w-4.5" />
                  </span>
                </div>
                <h3 className="t-h3 mt-auto pt-10 text-white">
                  <Words text={s.title} /><span className="sr-only">: start a project enquiry</span>
                </h3>
                <p className={`mt-3 text-[15px] leading-relaxed ${s.hot ? "text-white" : "text-muted"}`}>{s.text}</p>
              </a>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
