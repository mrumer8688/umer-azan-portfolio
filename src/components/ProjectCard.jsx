import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import ProjectThumb from "./ProjectThumb";
import ProjectLinks from "./ProjectLinks";

export default function ProjectCard({ project }) {
  return (
    <article className="card card-hover group flex h-full flex-col overflow-hidden">
      <Link href={project.caseStudyUrl ?? `/projects/${project.slug}`} tabIndex={-1} aria-hidden className="block">
        <ProjectThumb project={project} />
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="t-h3 text-white">
          <Link href={project.caseStudyUrl ?? `/projects/${project.slug}`} className="inline-flex min-h-11 items-center gap-1.5 hover:text-brand">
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
        <div className="mt-auto flex flex-wrap gap-2.5 pt-5">
          <ProjectLinks project={project} />
          <Link href={project.caseStudyUrl ?? `/projects/${project.slug}`} className="btn btn-ghost !min-h-[44px] sm:!min-h-[38px] !px-3.5 !text-[0.8rem]">
            Case Study <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
            <span className="sr-only">: {project.name}</span>
          </Link>
        </div>
      </div>
    </article>
  );
}
