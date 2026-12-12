import { ArrowUpRight } from "lucide-react";
import { FaGithub } from "react-icons/fa6";
import type { Project } from "@/data/site";

/** Live Demo always shows (disabled until a URL exists); Source Code only when a repo is available. */
export default function ProjectLinks({ project, size = "sm" }: { project: Project; size?: "sm" | "md" }) {
  const s = size === "sm" ? "!min-h-[38px] !px-3.5 !text-[0.8rem]" : "";
  return (
    <div className="flex flex-wrap gap-2.5">
      {project.liveUrl ? (
        <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className={`btn btn-primary ${s}`}>
          Live Demo <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
        </a>
      ) : (
        <span aria-disabled="true" title="Live demo link coming soon" className={`btn btn-ghost ${s}`}>
          Live Demo · Soon
        </span>
      )}
      {project.repoUrl && (
        <a href={project.repoUrl} target="_blank" rel="noopener noreferrer" className={`btn btn-ghost ${s}`}>
          <FaGithub className="h-3.5 w-3.5" aria-hidden /> Source Code
        </a>
      )}
    </div>
  );
}
