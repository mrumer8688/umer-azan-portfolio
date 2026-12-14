import Image from "next/image";
import { ImageIcon } from "lucide-react";
import type { Project } from "@/data/site";

const accents: Record<Project["accent"], string> = {
  violet: "from-[#2a1450] via-[#140b26] to-[#070509]",
  silver: "from-[#3a3a3e] via-[#18181a] to-[#060606]",
  blue: "from-[#10265a] via-[#0a1430] to-[#05070d]",
};

/** Real screenshot when provided; otherwise a branded cover that clearly says the screenshot is on its way. */
export default function ProjectThumb({ project, priority = false, large = false, titleClass }: { project: Project; priority?: boolean; large?: boolean; titleClass?: string }) {
  if (project.image) {
    return (
      <div className="relative aspect-[16/10] overflow-hidden">
        <Image
          src={project.image}
          alt={`${project.name} screenshot`}
          fill
          priority={priority}
          sizes={large ? "(min-width: 1024px) 60vw, 100vw" : "(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"}
          className="object-cover object-top transition duration-700 group-hover:scale-105"
        />
      </div>
    );
  }
  return (
    <div className={`relative aspect-[16/10] overflow-hidden bg-gradient-to-br ${accents[project.accent]}`}>
      <div
        aria-hidden
        className="absolute inset-0 opacity-30 [background-image:linear-gradient(rgba(255,255,255,0.08)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.08)_1px,transparent_1px)] [background-size:28px_28px] [mask-image:radial-gradient(80%_80%_at_50%_40%,#000,transparent)]"
      />
      <div aria-hidden className="absolute -bottom-10 left-1/2 h-32 w-2/3 -translate-x-1/2 rounded-full bg-brand/30 blur-3xl transition duration-700 group-hover:bg-brand/50" />
      <div className="absolute inset-0 grid place-items-center">
        <span
          className={`font-display uppercase tracking-[0.01em] text-white/90 transition duration-700 group-hover:scale-105 ${
            titleClass ?? (large ? "text-[clamp(2.5rem,7vw,5rem)]" : "text-[clamp(1.6rem,3vw,2.1rem)]")
          }`}
        >
          {project.name}
        </span>
      </div>
      <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-black/50 px-2.5 py-1 text-[0.8125rem] font-medium text-white/80 backdrop-blur">
        <ImageIcon className="h-3 w-3" aria-hidden /> Screenshot coming soon
      </span>
    </div>
  );
}
