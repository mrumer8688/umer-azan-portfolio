import { ArrowUpRight } from "lucide-react";
import { FaGithub } from "react-icons/fa6";
import type { Project } from "@/data/site";

/** Renders only the links that exist. With no live or repo URL it renders nothing (no placeholder buttons). */
export default function ProjectLinks({ project, size = "sm" }: { project: Project; size?: "sm" | "md" }) {
  if (!project.liveUrl && !project.repoUrl) return null;
  const s = size === "sm" ? "!min-h-[44px] sm:!min-h-[38px] !px-3.5 !text-[0.8rem]" : "";
  return (
    <div className="flex flex-wrap gap-2.5">
      {project.liveUrl && (
        <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className={`btn btn-primary ${s}`}>
          Live Demo <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
        </a>
      )}
      {project.repoUrl && (
        <a href={project.repoUrl} target="_blank" rel="noopener noreferrer" className={`btn btn-ghost ${s}`}>
          <FaGithub className="h-3.5 w-3.5" aria-hidden /> Source Code
        </a>
      )}
    </div>
  );
}
