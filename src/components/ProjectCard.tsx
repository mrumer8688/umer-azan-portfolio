import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import ProjectThumb from "./ProjectThumb";
import ProjectLinks from "./ProjectLinks";
import type { Project } from "@/data/site";

export default function ProjectCard({ project }: { project: Project }) {
  return (
    <article className="card card-hover group flex h-full flex-col overflow-hidden">
      <Link href={`/projects/${project.slug}`} aria-label={`${project.name} case study`} className="block">
        <ProjectThumb project={project} />
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-lg font-semibold text-white">
          <Link href={`/projects/${project.slug}`} className="inline-flex min-h-11 items-center gap-1.5 hover:text-brand">
            {project.name} <ArrowUpRight className="h-4 w-4 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden />
          </Link>
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-muted">{project.summary}</p>
        <ul className="mt-4 flex flex-wrap gap-2" aria-label="Technologies">
          {project.verified ? (
            project.tags.map((t) => (
              <li key={t} className="chip">
                {t}
              </li>
            ))
          ) : (
            <li className="chip border-dashed !text-white/60">Tech stack pending verification</li>
          )}
        </ul>
        <div className="mt-auto pt-5">
          <ProjectLinks project={project} />
        </div>
      </div>
    </article>
  );
}
