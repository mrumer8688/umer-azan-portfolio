import { Bot, Sparkles } from "lucide-react";
import { FaCss3Alt } from "react-icons/fa6";
import {
  SiExpress, SiGit, SiGithub, SiHtml5, SiJavascript, SiMongodb, SiMongoose,
  SiNextdotjs, SiNodedotjs, SiReact, SiTailwindcss,
} from "react-icons/si";
import Depth from "./Depth";
import SkillsStrip from "./SkillsStrip";
import SectionLabel from "./editorial/SectionLabel";

type Skill = { name: string; icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }> };

// The same 14 skills as before, grouped by what they are used for.
const groups: { title: string; skills: Skill[] }[] = [
  {
    title: "Front-End",
    skills: [
      { name: "HTML5", icon: SiHtml5 },
      { name: "CSS3", icon: FaCss3Alt },
      { name: "JavaScript", icon: SiJavascript },
      { name: "React.js", icon: SiReact },
      { name: "Next.js", icon: SiNextdotjs },
      { name: "Tailwind CSS", icon: SiTailwindcss },
    ],
  },
  {
    title: "Back-End & Data",
    skills: [
      { name: "Node.js", icon: SiNodedotjs },
      { name: "Express.js", icon: SiExpress },
      { name: "MongoDB", icon: SiMongodb },
      { name: "Mongoose", icon: SiMongoose },
    ],
  },
  {
    title: "Version Control",
    skills: [
      { name: "Git", icon: SiGit },
      { name: "GitHub", icon: SiGithub },
    ],
  },
  {
    title: "AI Development",
    skills: [
      { name: "Prompt Engineering", icon: Sparkles },
      { name: "Agentic AI Development", icon: Bot },
    ],
  },
];

const all = groups.flatMap((g) => g.skills.map((s) => s.name));

export default function Skills() {
  return (
    <section id="skills" aria-labelledby="skills-title" className="band alt skl-ed overflow-hidden" data-scene>
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <SectionLabel label="My skills" tag={`${all.length} technologies`} />
        <div className="skl-top">
          <Depth sceneHead preset="flip" items=".skl-head > span" className="skl-head-wrap" step={90}>
            <h2 id="skills-title" data-scene-head className="skl-head">
              <span>Technologies</span>
              <span className="text-orange">I Work With.</span>
            </h2>
          </Depth>
        </div>

        <Depth preset="swing" items=".skl-row" own>
        <ol className="skl-groups" aria-label="Skills by area">
          {groups.map((g, i) => (
            <li key={g.title} className="skl-group">
              <div className="skl-row">
                <span className="skl-idx">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="skl-title">{g.title}</h3>
                <ul className="skl-list" aria-label={g.title}>
                  {g.skills.map((s) => (
                    <li key={s.name} className="skl-item">
                      <s.icon className="skl-icon" aria-hidden />
                      <span>{s.name}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ol>
        </Depth>
      </div>
      <Depth preset="plane" items=".skl-plane">
        <div className="skl-plane">
          <SkillsStrip names={all} />
        </div>
      </Depth>
    </section>
  );
}
