import { Bot, Sparkles } from "lucide-react";
import { FaCss3Alt } from "react-icons/fa6";
import {
  SiExpress, SiGit, SiGithub, SiHtml5, SiJavascript, SiMongodb, SiMongoose,
  SiNextdotjs, SiNodedotjs, SiReact, SiTailwindcss,
} from "react-icons/si";
import ScrubReveal from "./ScrubReveal";
import SkillsStrip from "./SkillsStrip";
import SectionHeading from "./SectionHeading";

type Skill = { name: string; icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>; color: string };

const skills: Skill[] = [
  { name: "HTML5", icon: SiHtml5, color: "#E34F26" },
  { name: "CSS3", icon: FaCss3Alt, color: "#2F7BEA" },
  { name: "JavaScript", icon: SiJavascript, color: "#F7DF1E" },
  { name: "React.js", icon: SiReact, color: "#61DAFB" },
  { name: "Next.js", icon: SiNextdotjs, color: "#FFFFFF" },
  { name: "Tailwind CSS", icon: SiTailwindcss, color: "#38BDF8" },
  { name: "Node.js", icon: SiNodedotjs, color: "#5FA04E" },
  { name: "Express.js", icon: SiExpress, color: "#FFFFFF" },
  { name: "MongoDB", icon: SiMongodb, color: "#47A248" },
  { name: "Mongoose", icon: SiMongoose, color: "#C9454B" },
  { name: "Git", icon: SiGit, color: "#F05032" },
  { name: "GitHub", icon: SiGithub, color: "#FFFFFF" },
  { name: "Prompt Engineering", icon: Sparkles, color: "#FF8A1F" },
  { name: "Agentic AI Development", icon: Bot, color: "#FF8A1F" },
];

export default function Skills() {
  return (
    <section id="skills" aria-labelledby="skills-title" className="band alt">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-[0.9fr_1.6fr] lg:items-center lg:gap-14">
        <SectionHeading id="skills-title" eyebrow="My skills" title="Technologies" highlight="I Work With." />
        <ScrubReveal role="list" aria-label="Skills" className="flex flex-wrap gap-3">
            {skills.map((s) => (
              <div
                role="listitem"
                key={s.name}
                className="card group flex min-h-[52px] items-center gap-3 rounded-2xl px-4 py-2.5 transition-[translate,border-color] duration-200 hover:-translate-y-1 hover:border-brand/60"
              >
                <s.icon className="h-6 w-6 shrink-0 transition group-hover:scale-110" style={{ color: s.color }} aria-hidden />
                <span className="text-[0.92rem] font-medium text-white">{s.name}</span>
              </div>
            ))}
        </ScrubReveal>
      </div>
      <SkillsStrip names={skills.map((s) => s.name)} />
    </section>
  );
}
