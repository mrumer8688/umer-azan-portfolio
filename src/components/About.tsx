import { ArrowUpRight, CodeXml, Layers, Zap } from "lucide-react";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";
import { focusAreas } from "@/data/site";

const cards = [
  { n: "01", icon: CodeXml, title: "Modern Development", text: "Build clean, scalable and maintainable web applications." },
  { n: "02", icon: Zap, title: "Performance Focused", text: "Deliver fast, optimized and user-friendly web experiences.", hot: true },
  { n: "03", icon: Layers, title: "Scalable Solutions", text: "Build reliable and production-ready applications." },
];

export default function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="band alt glow-right">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-[0.9fr_1.6fr] lg:items-center lg:gap-14">
        <SectionHeading id="about-title" eyebrow="About me" title="Developer With" highlight="Purpose.">
          <p className="mt-5 max-w-md text-[15px] leading-relaxed text-muted">
            I&apos;m a Front-End Developer at Enigmatix, building modern, responsive and high-performance web
            applications using React.js and the MERN stack. Alongside the front end, I build full-stack features and
            use AI-assisted workflows to ship faster.
          </p>
          <ul className="mt-6 flex max-w-md flex-wrap gap-2" aria-label="Focus areas">
            {focusAreas.map((f) => (
              <li key={f} className="chip">
                {f}
              </li>
            ))}
          </ul>
          <a
            href="#experience"
            className="mt-7 inline-flex items-center gap-1.5 font-semibold text-brand transition hover:gap-2.5"
          >
            More About Me <ArrowUpRight className="h-4 w-4" aria-hidden />
          </a>
        </SectionHeading>

        <div className="grid gap-5 sm:grid-cols-3">
          {cards.map((c, i) => (
            <Reveal key={c.n} delay={0.12 * i} tilt={18} y={80} className="h-full">
              <article className={`card card-hover group flex h-full flex-col overflow-hidden p-6 sm:min-h-[15.5rem] ${c.hot ? "card-hot" : ""}`}>
                <span
                  aria-hidden
                  className={`absolute right-4 top-2 text-[3.6rem] font-extrabold leading-none tracking-tight ${
                    c.hot ? "text-black/20" : "text-white/[0.07]"
                  }`}
                >
                  {c.n}
                </span>
                <c.icon className={`h-9 w-9 ${c.hot ? "text-black/80" : "text-brand"}`} strokeWidth={1.8} aria-hidden />
                <h3 className="mt-auto pt-10 text-xl font-semibold leading-tight text-white">{c.title}</h3>
                <p className={`mt-3 text-sm leading-relaxed ${c.hot ? "text-white/85" : "text-muted"}`}>{c.text}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
