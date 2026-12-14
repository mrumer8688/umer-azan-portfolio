import { ArrowUpRight, Bot, CodeXml, Layers } from "lucide-react";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";
import { focusAreas } from "@/data/site";
import Words from "./editorial/Words";

const cards = [
  { n: "01", icon: CodeXml, title: "Front-End Focus", text: "Interfaces built with HTML5, CSS3, JavaScript, React.js, Next.js and Tailwind CSS." },
  { n: "02", icon: Layers, title: "MERN Stack", text: "Full-stack web applications with MongoDB, Mongoose, Express.js, React.js and Node.js.", hot: true },
  { n: "03", icon: Bot, title: "AI-Assisted Development", text: "Prompt engineering and agentic AI development as part of how I build for the web." },
];

export default function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="band alt">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-[0.9fr_1.6fr] lg:items-center lg:gap-14">
        <SectionHeading id="about-title" eyebrow="About me" title="Developer With" highlight="Purpose.">
          <p className="mt-5 max-w-[34rem] text-base leading-relaxed text-muted">
            I&apos;m Umer Azan, a Front-End Developer at Enigmatix in Bahawalpur, Pakistan. I build responsive,
            user-friendly web applications with React.js and Next.js, and full-stack features with the MERN stack:
            MongoDB, Express.js, React.js and Node.js. I also work with AI-assisted and agentic AI development.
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
            className="mt-5 inline-flex min-h-11 items-center gap-1.5 font-semibold text-brand transition hover:gap-2.5"
          >
            More About Me <ArrowUpRight className="h-4 w-4" aria-hidden />
          </a>
        </SectionHeading>

        <div className="grid gap-5 sm:grid-cols-3">
          {cards.map((c, i) => (
            <Reveal key={c.n} delay={0.12 * i} tilt={18} y={80} className="h-full">
              <article className={`card card-hover group flex h-full flex-col overflow-hidden p-6 sm:min-h-[15.5rem] ${c.hot ? "card-hot" : ""}`}>
                {/* Decorative number drawn as CSS content, so it is not read out or treated as text */}
                <span
                  aria-hidden
                  data-n={c.n}
                  className={`deco-num font-display absolute right-4 top-2 text-[4rem] leading-none ${
                    c.hot ? "text-black/20" : "text-white/[0.07]"
                  }`}
                />
                <c.icon className={`h-9 w-9 ${c.hot ? "text-black/80" : "text-brand"}`} strokeWidth={1.8} aria-hidden />
                <h3 className="t-h3 mt-auto pt-10 text-white"><Words text={c.title} /></h3>
                <p className={`mt-3 text-[15px] leading-relaxed ${c.hot ? "text-white" : "text-muted"}`}>{c.text}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
