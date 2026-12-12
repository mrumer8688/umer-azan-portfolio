import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import ProjectCard from "./ProjectCard";
import ProjectShowcase from "./ProjectShowcase";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";
import { projects } from "@/data/site";

export default function Projects() {
  return (
    <section id="projects" aria-labelledby="projects-title" className="band glow-left">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-[0.75fr_2fr] lg:gap-12">
        <SectionHeading id="projects-title" eyebrow="Featured projects" title="Selected Work That Showcases" highlight="My Skills.">
          <Link href="/projects" className="btn btn-ghost mt-8">
            View All Projects <ArrowUpRight className="h-4 w-4" aria-hidden />
          </Link>
        </SectionHeading>

        {/* Tablet and up: interactive accordion gallery */}
        <Reveal y={80} tilt={12} className="hidden sm:block">
          <ProjectShowcase />
        </Reveal>

        {/* Phones: stacked cards */}
        <div className="grid gap-5 sm:hidden">
          {projects.map((p, i) => (
            <Reveal key={p.slug} delay={0.05 * i} className="h-full">
              <ProjectCard project={p} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
