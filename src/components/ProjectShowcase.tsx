"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import AccordionGallery from "./rb/AccordionGallery";
import ProjectLinks from "./ProjectLinks";
import { projects } from "@/data/site";

/** Projects as a React Bits AccordionGallery, with a details card that follows the open panel. */
export default function ProjectShowcase() {
  const [active, setActive] = useState(0);
  const onActiveChange = useCallback((i: number) => setActive(i), []);
  const p = projects[active];

  const items = projects.map((pr) => ({
    image: pr.image || `/images/projects/${pr.slug}-cover.svg`,
    label: pr.name,
    alt: pr.image ? `${pr.name} screenshot` : `${pr.name} cover`,
    link: `/projects/${pr.slug}`,
  }));

  return (
    <div className="flex flex-col gap-5">
      <AccordionGallery
        items={items}
        defaultIndex={0}
        height={380}
        gap={12}
        radius={20}
        expandRatio={0.62}
        accentColor="#ff6a00"
        overlayColor="#050505"
        tilt={6}
        grayscale
        onActiveChange={onActiveChange}
      />
      <div className="card shine relative min-h-[12.5rem] overflow-hidden p-6 sm:p-7">
        <AnimatePresence mode="wait">
          <motion.div
            key={p.slug}
            initial={{ opacity: 0, y: 16, filter: "blur(6px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -12, filter: "blur(6px)" }}
            transition={{ duration: 0.35 }}
            className="ssr-reveal grid gap-5 md:grid-cols-[1.4fr_1fr] md:items-end"
          >
            <div>
              <p className="text-[13px] font-semibold uppercase tracking-[0.12em] text-brand">
                Project {String(active + 1).padStart(2, "0")} / {String(projects.length).padStart(2, "0")}
              </p>
              <h3 className="mt-2 text-2xl font-bold text-white">
                <Link href={`/projects/${p.slug}`} className="inline-flex min-h-11 items-center gap-2 hover:text-brand">
                  {p.name} <ArrowUpRight className="h-5 w-5" aria-hidden />
                </Link>
              </h3>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">{p.summary}</p>
              <ul className="mt-4 flex flex-wrap gap-2" aria-label="Technologies">
                {p.verified ? (
                  p.tags.map((t) => (
                    <li key={t} className="chip">
                      {t}
                    </li>
                  ))
                ) : (
                  <li className="chip border-dashed !text-white/60">Tech stack pending verification</li>
                )}
              </ul>
            </div>
            <div className="flex flex-wrap gap-2.5 md:justify-end">
              <ProjectLinks project={p} />
              <Link href={`/projects/${p.slug}`} className="btn btn-ghost !min-h-[44px] sm:!min-h-[38px] !px-3.5 !text-[0.8rem]">
                Case Study <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
              </Link>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
      <p className="text-[13px] text-white/65">Hover or tap a panel to explore. Click the open panel for the full case study.</p>
    </div>
  );
}
