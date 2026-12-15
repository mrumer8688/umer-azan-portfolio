import type { Metadata } from "next";
import { AppWindow, CodeXml, ServerCog } from "lucide-react";
import { SiGit, SiMongodb, SiNextdotjs, SiNodedotjs, SiReact, SiTailwindcss } from "react-icons/si";
import Button from "@/components/editorial/Button";
import EditorialHeading from "@/components/editorial/EditorialHeading";
import GiantLetters from "@/components/editorial/GiantLetters";
import IntroLine from "@/components/editorial/IntroLine";
import NumberedCard from "@/components/editorial/NumberedCard";
import Pill from "@/components/editorial/Pill";
import SectionLabel from "@/components/editorial/SectionLabel";

// Internal reference page for the editorial design system (Phase 2). Not linked, not indexed.
export const metadata: Metadata = {
  title: "Design system",
  robots: { index: false, follow: false },
  alternates: { canonical: "/styleguide" },
};

const colors = [
  { name: "Background", token: "--color-bg", hex: "#0B0807" },
  { name: "Surface", token: "--color-surface", hex: "#14100D" },
  { name: "Cream", token: "--color-cream", hex: "#E8D7C3" },
  { name: "Orange", token: "--color-orange", hex: "#F36B18" },
  { name: "Muted text", token: "--color-muted", hex: "#A69A8D" },
  { name: "Border", token: "--color-line-warm", hex: "rgba(232,215,195,.22)" },
];

// Real content only: the three current services and verified skills.
const cards = [
  { icon: CodeXml, title: "Front-End Development", text: "Responsive, user-friendly interfaces built with React.js, Next.js and Tailwind CSS." },
  { icon: AppWindow, title: "Web Application Development", text: "Interactive web applications in React.js and Next.js, from routing to forms and APIs." },
  { icon: ServerCog, title: "Full-Stack Development", text: "Complete MERN applications: MongoDB, Node.js and Express.js APIs, and a React.js front end." },
];
const pills = [
  { name: "React.js", icon: SiReact, color: "#61DAFB" },
  { name: "Next.js", icon: SiNextdotjs, color: "#E8D7C3" },
  { name: "Tailwind CSS", icon: SiTailwindcss, color: "#38BDF8" },
  { name: "Node.js", icon: SiNodedotjs, color: "#5FA04E" },
  { name: "MongoDB", icon: SiMongodb, color: "#47A248" },
  { name: "Git", icon: SiGit, color: "#F05032" },
];

function Block({ label, tag, children }: { label: string; tag?: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-line py-14 sm:py-20">
      <SectionLabel label={label} tag={tag} className="mb-10" />
      {children}
    </section>
  );
}

export default function StyleGuide() {
  return (
    <main id="main" className="mx-auto max-w-7xl px-5 pb-24 sm:px-8">
      <header className="relative isolate overflow-hidden py-20 sm:py-28">
        <GiantLetters text={"DS"} faint className="right-[-2%] top-6" />
        <p className="eyebrow">Umer Azan · Style guide</p>
        <EditorialHeading as="h1" lead="Design" accent="System" className="mt-6" />
        <IntroLine className="mt-8">
          Colours, type, spacing and the reusable pieces every redesigned section is built from.
        </IntroLine>
      </header>

      <Block label="Colour" tag="Palette">
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {colors.map((c) => (
            <li key={c.token} className="overflow-hidden rounded-lg border border-line">
              <div className="h-24" style={{ background: c.hex }} />
              <div className="p-3 text-sm">
                <p className="font-semibold text-cream">{c.name}</p>
                <p className="text-muted">{c.hex}</p>
                <p className="mt-1 text-[0.7rem] text-muted">{c.token}</p>
              </div>
            </li>
          ))}
        </ul>
      </Block>

      <Block label="Typography" tag="Libre Baskerville · Manrope">
        <div className="space-y-10">
          <div>
            <p className="ed-tag mb-4 inline-block">Display H1 · Libre Baskerville</p>
            <p className="ed-heading is-h1">Building modern<span className="ed-accent">web experiences</span></p>
          </div>
          <div>
            <p className="ed-tag mb-4 inline-block">Display H2</p>
            <p className="ed-heading">Selected<span className="ed-accent">Work</span></p>
          </div>
          <div>
            <p className="ed-tag mb-4 inline-block">H3 / card title</p>
            <p className="ed-card-title">Front-End Development</p>
          </div>
          <div className="grid gap-8 md:grid-cols-2">
            <div>
              <p className="ed-tag mb-4 inline-block">Body · Manrope</p>
              <p className="max-w-xl text-cream/85">
                I build modern, responsive and user-friendly web applications with React.js and Next.js, and full-stack
                MERN features with Node.js, Express.js and MongoDB. Currently at Enigmatix, Bahawalpur.
              </p>
            </div>
            <div>
              <p className="ed-tag mb-4 inline-block">Label</p>
              <p className="eyebrow">Front-End Developer</p>
              <p className="mt-3 text-[0.75rem] font-semibold uppercase tracking-[0.2em] text-muted">Muted label</p>
            </div>
          </div>
        </div>
      </Block>

      <Block label="Section header" tag="What I do">
        <div className="relative isolate overflow-hidden rounded-2xl border border-line px-6 py-14 sm:px-12">
          <GiantLetters text={"SK\nILLS"} className="right-[3%] top-[10%] hidden text-right lg:block" style={{ fontSize: "clamp(8rem, 13vw, 13rem)" }} />
          <div className="lg:max-w-[56%]"><EditorialHeading lead="Skills &" accent="Technologies" /></div>
          <IntroLine className="mt-8">
            Tools I use to build responsive, real-world web applications.
          </IntroLine>
          <div className="mt-10 flex max-w-xl flex-wrap gap-3">
            {pills.map((p) => (
              <Pill key={p.name} icon={<p.icon style={{ color: p.color }} />}>{p.name}</Pill>
            ))}
          </div>
        </div>
      </Block>

      <Block label="Buttons">
        <div className="flex flex-wrap gap-4">
          <Button href="/#projects">View projects</Button>
          <Button href="/#about" variant="ghost">About me</Button>
          <Button href="/#contact" variant="outline">Get in touch</Button>
        </div>
      </Block>

      <Block label="Numbered cards" tag="Services">
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {cards.map((c, i) => (
            <NumberedCard key={c.title} index={i + 1} title={c.title} text={c.text} icon={<c.icon className="h-7 w-7" />} />
          ))}
        </div>
      </Block>

      <Block label="Separators & spacing" tag="8px base">
        <hr className="ed-sep" />
        <div className="mt-8 flex flex-wrap items-end gap-4">
          {[1, 2, 3, 4, 6, 8, 12, 16].map((n) => (
            <div key={n} className="text-center text-xs text-muted">
              <div className="bg-orange/70" style={{ width: `${n * 8}px`, height: `${n * 8}px` }} />
              <p className="mt-2">{n * 8}px</p>
            </div>
          ))}
        </div>
      </Block>
    </main>
  );
}
