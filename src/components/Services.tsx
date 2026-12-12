"use client";

import { ArrowUpRight, AppWindow, CodeXml, ServerCog } from "lucide-react";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";
import { prefillSubject } from "@/lib/prefill";

const services = [
  {
    icon: CodeXml,
    title: "Frontend Development",
    text: "Build responsive and high-performance interfaces using React and Next.js.",
    hot: true,
  },
  {
    icon: AppWindow,
    title: "Web Application Development",
    text: "Develop interactive and feature-rich web applications with modern technologies.",
  },
  {
    icon: ServerCog,
    title: "Full-Stack Development",
    text: "Build complete MERN applications, from MongoDB data and Express APIs to polished React front ends.",
  },
];

export default function Services() {
  return (
    <section id="services" aria-labelledby="services-title" className="band glow-left">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-[0.9fr_1.6fr] lg:items-center lg:gap-14">
        <SectionHeading
          id="services-title"
          eyebrow="Services"
          title="What I Can Do"
          highlight="For You."
          text="Focused on building high-quality, scalable, and modern web applications."
        />
        <div className="grid gap-5 sm:grid-cols-3">
          {services.map((s, i) => (
            <Reveal key={s.title} delay={0.12 * i} direction="horizontal" y={80} className="h-full">
              <a
                href="#contact"
                onClick={() => prefillSubject(`${s.title} enquiry`)}
                aria-label={`${s.title}: start a project enquiry`}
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
                <h3 className="mt-auto pt-10 text-xl font-semibold leading-tight text-white">{s.title}</h3>
                <p className={`mt-3 text-sm leading-relaxed ${s.hot ? "text-white/85" : "text-muted"}`}>{s.text}</p>
              </a>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
