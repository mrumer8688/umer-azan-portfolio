"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import ProjectThumb from "./ProjectThumb";
import ProjectLinks from "./ProjectLinks";
import SectionHeading from "./SectionHeading";
import { projects } from "@/data/site";

gsap.registerPlugin(ScrollTrigger);

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Featured projects as one horizontal rail.
 * - Desktop (1280px+ wide, 700px+ tall, motion allowed): the section pins and vertical scroll drives the rail sideways
 *   (GSAP ScrollTrigger scrub), so scrolling back up reverses it.
 * - Phones, tablets, reduced motion and no-JS: a native swipe carousel with scroll snapping, no pinning.
 */
export default function ProjectsGallery() {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLUListElement>(null);
  const st = useRef<ScrollTrigger | null>(null);
  const [active, setActive] = useState(0);
  const [pinned, setPinned] = useState(false);

  // Pin only on desktop with motion allowed; everywhere else stays a native carousel.
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1280px) and (min-height: 700px) and (prefers-reduced-motion: no-preference)");
    const sync = () => setPinned(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  // Desktop pinned scene. The inner stage is pinned (not the section) so React keeps owning the section node.
  useEffect(() => {
    const sec = section.current;
    const stg = stage.current;
    const r = rail.current;
    const t = track.current;
    if (!pinned || !sec || !stg || !r || !t) return;
    const ctx = gsap.context(() => {
      const slides = gsap.utils.toArray<HTMLElement>(".pg-slide", t);
      const bar = sec.querySelector(".pg-bar");
      const distance = () => Math.max(0, r.scrollWidth - window.innerWidth);
      // Slide centres in rail coordinates (independent of the rail's current x and of offsetParent).
      const measure = () => {
        const left = r.getBoundingClientRect().left;
        return slides.map((s) => {
          const b = s.getBoundingClientRect();
          return b.left - left + b.width / 2;
        });
      };
      let centres: number[] = measure();
      // The current slide is the one whose centre is nearest the screen centre. It is read from the rail's
      // rendered x (GSAP's cached value) and slide centres measured once per refresh, so no layout reads per frame.
      const syncActive = () => {
        const mid = -Number(gsap.getProperty(r, "x")) + window.innerWidth / 2;
        let best = 0;
        centres.forEach((c, i) => {
          if (Math.abs(c - mid) < Math.abs(centres[best] - mid)) best = i;
        });
        setActive(best);
      };
      const tween = gsap.to(r, {
        x: () => -distance(),
        ease: "none",
        onUpdate: syncActive,
        scrollTrigger: {
          trigger: stg,
          start: "top top",
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 0.8,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          // Created after the triggers further down the page, so it must be measured first:
          // its pin spacing shifts everything below it.
          refreshPriority: 1,
          onRefresh: () => {
            centres = measure();
          },
          onUpdate: (self) => {
            if (bar) gsap.set(bar, { scaleX: self.progress });
          },
        },
      });
      st.current = tween.scrollTrigger ?? null;

      // Each card eases in as it travels toward the centre, and its cover drifts for depth.
      slides.forEach((s) => {
        gsap.fromTo(
          s.querySelector(".pg-card"),
          { scale: 0.9, opacity: 0.45 },
          {
            scale: 1,
            opacity: 1,
            ease: "none",
            scrollTrigger: { trigger: s, containerAnimation: tween, start: "left right", end: "center 60%", scrub: true },
          },
        );
        gsap.fromTo(
          s.querySelector(".pg-cover"),
          { xPercent: -3 },
          {
            xPercent: 3,
            ease: "none",
            scrollTrigger: { trigger: s, containerAnimation: tween, start: "left right", end: "right left", scrub: true },
          },
        );
      });
      gsap.fromTo(
        sec.querySelector(".pg-intro"),
        { opacity: 1 },
        { opacity: 0.25, ease: "none", scrollTrigger: { trigger: stg, start: "top top", end: () => `+=${window.innerWidth * 0.45}`, scrub: true } },
      );
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    }, sec);
    return () => {
      st.current = null;
      ctx.revert();
    };
  }, [pinned]);

  // Carousel mode: keep the counter in sync with the swipe position.
  useEffect(() => {
    const t = track.current;
    if (!t || pinned) return;
    const onScroll = () => {
      const slides = Array.from(t.children) as HTMLElement[];
      const left = t.getBoundingClientRect().left;
      let best = 0;
      let bestD = Infinity;
      slides.forEach((s, i) => {
        const d = Math.abs(s.getBoundingClientRect().left - left);
        if (d < bestD) {
          bestD = d;
          best = i;
        }
      });
      // When the last cards all fit, reaching the end means the last one is current.
      if (t.scrollLeft >= t.scrollWidth - t.clientWidth - 2 && t.scrollLeft > 0) best = slides.length - 1;
      setActive(best);
    };
    t.addEventListener("scroll", onScroll, { passive: true });
    return () => t.removeEventListener("scroll", onScroll);
  }, [pinned]);

  const go = useCallback(
    (i: number) => {
      const idx = Math.max(0, Math.min(projects.length - 1, i));
      const t = track.current;
      if (!t) return;
      const slide = t.children[idx] as HTMLElement;
      const trig = st.current;
      if (pinned && trig) {
        // Scroll the page to the point where this slide sits in the centre.
        const railEl = rail.current!;
        const b = slide.getBoundingClientRect();
        const centreOffset = b.left - railEl.getBoundingClientRect().left + b.width / 2 - window.innerWidth / 2;
        const max = trig.end - trig.start;
        const y = trig.start + Math.max(0, Math.min(max, centreOffset));
        // Go through Lenis when it is running so the two smooth scrollers don't fight.
        const lenis = (window as unknown as { __lenis?: { scrollTo: (y: number, o?: object) => void } }).__lenis;
        if (lenis) lenis.scrollTo(y, { duration: 1 });
        else window.scrollTo({ top: y, behavior: "smooth" });
      } else {
        t.scrollTo({ left: slide.offsetLeft - t.offsetLeft, behavior: "smooth" });
      }
    },
    [pinned],
  );

  // Keyboard users: tabbing into an off-screen card brings it into view.
  const onFocus = (e: React.FocusEvent) => {
    if (!pinned || !track.current) return;
    const slide = (e.target as HTMLElement).closest(".pg-slide");
    const i = slide ? Array.from(track.current.children).indexOf(slide) : -1;
    if (i >= 0 && i !== active) go(i);
  };

  return (
    <section
      ref={section}
      id="projects"
      aria-labelledby="projects-title"
      className={`band lit overflow-hidden ${pinned ? "!py-0" : ""}`}
    >
      <div ref={stage} className={pinned ? "flex h-screen flex-col justify-center" : ""}>
        <div
          ref={rail}
          onFocus={onFocus}
          className={`flex flex-col gap-10 px-5 sm:px-8 lg:flex-row lg:items-center lg:gap-12 ${
            pinned ? "w-max pl-[max(2.5rem,calc((100vw-80rem)/2+2rem))] pr-[18vw] will-change-transform" : "mx-auto max-w-7xl"
          }`}
        >
          <div className={`pg-intro shrink-0 ${pinned ? "w-[24rem]" : "lg:w-[19rem]"}`}>
            <SectionHeading id="projects-title" eyebrow="Featured projects" title="Selected Work That Showcases" highlight="My Skills.">
              <Link href="/projects" className="btn btn-ghost mt-8">
                View All Projects <ArrowUpRight className="h-4 w-4" aria-hidden />
              </Link>
              <p className="mt-6 hidden items-center gap-2 text-[13px] text-white/65 lg:flex">
                {pinned ? "Scroll to move through the projects" : "Swipe or use the arrows to browse"}
                <ArrowRight className="h-3.5 w-3.5 text-brand" aria-hidden />
              </p>
            </SectionHeading>
          </div>

          <ul
            ref={track}
            aria-label="Featured projects"
            className={`flex gap-5 lg:gap-8 ${
              pinned
                ? ""
                : "pg-snap -mx-5 min-w-0 snap-x snap-mandatory overflow-x-auto scroll-px-5 px-5 pb-2 sm:-mx-8 sm:scroll-px-8 sm:px-8 lg:mx-0 lg:flex-1 lg:scroll-px-0 lg:px-0"
            }`}
          >
            {projects.map((p, i) => (
              <li
                key={p.slug}
                className={`pg-slide shrink-0 snap-start ${
                  pinned ? "min-h-[min(62vh,34rem)] w-[min(64vw,60rem)]" : "w-[86%] sm:w-[62%] lg:w-[min(30rem,80%)]"
                }`}
                aria-label={`Project ${i + 1} of ${projects.length}: ${p.name}`}
              >
                <article
                  className={`pg-card card group grid h-full overflow-hidden ${
                    pinned ? "grid-cols-[1.25fr_1fr]" : "grid-cols-1 grid-rows-[auto_1fr]"
                  }`}
                >
                  <Link
                    href={`/projects/${p.slug}`}
                    // Duplicate of the title link below: hidden from keyboard and screen readers.
                    tabIndex={-1}
                    aria-hidden
                    className={`relative block overflow-hidden ${pinned ? "h-full min-h-[18rem]" : ""}`}
                  >
                    <div className={`pg-cover h-full w-full ${pinned ? "scale-[1.07] [&>div]:aspect-auto [&>div]:h-full" : ""}`}>
                      <ProjectThumb project={p} titleClass="text-center text-[clamp(1.9rem,3.4vw,3.4rem)] leading-[1.05]" />
                    </div>
                  </Link>
                  <div className="flex flex-col p-5 sm:p-7">
                    <p className="text-[13px] font-semibold uppercase tracking-[0.12em] text-brand">
                      Project {pad(i + 1)} / {pad(projects.length)}
                    </p>
                    <h3 className="mt-2 text-2xl font-bold text-white">
                      <Link href={`/projects/${p.slug}`} className="inline-flex min-h-11 items-center gap-2 hover:text-brand">
                        {p.name} <ArrowUpRight className="h-5 w-5" aria-hidden />
                      </Link>
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted">{p.summary}</p>
                    {(p.role || p.projectType) && (
                      <dl className="mt-4 grid gap-1 text-[13px] text-white/70">
                        {p.role && (
                          <div className="flex gap-2">
                            <dt className="text-white/50">Role</dt>
                            <dd>{p.role}</dd>
                          </div>
                        )}
                        {p.projectType && (
                          <div className="flex gap-2">
                            <dt className="text-white/50">Type</dt>
                            <dd>{p.projectType}</dd>
                          </div>
                        )}
                      </dl>
                    )}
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
                    <div className="mt-auto flex flex-wrap gap-2.5 pt-5">
                      <ProjectLinks project={p} />
                      <Link href={`/projects/${p.slug}`} className="btn btn-ghost !min-h-[44px] !px-3.5 !text-[0.8rem]">
                        Case Study <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                      </Link>
                    </div>
                  </div>
                </article>
              </li>
            ))}
          </ul>
        </div>

        {/* Counter, progress and arrows */}
        <div className={`mx-auto mt-8 flex max-w-7xl items-center gap-4 px-5 sm:px-8 ${pinned ? "w-full" : ""}`}>
          <p className="text-[13px] font-semibold tabular-nums tracking-[0.12em] text-white/75" aria-live="polite">
            <span className="text-brand">{pad(active + 1)}</span> / {pad(projects.length)}
          </p>
          <div aria-hidden className="relative h-px flex-1 overflow-hidden bg-white/10">
            {pinned ? (
              <div className="pg-bar absolute inset-0 origin-left scale-x-0 bg-brand" />
            ) : (
              <div
                className="absolute inset-y-0 left-0 bg-brand transition-[width] duration-300"
                style={{ width: `${((active + 1) / projects.length) * 100}%` }}
              />
            )}
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => go(active - 1)}
              disabled={active === 0}
              aria-label="Previous project"
              className="grid h-11 w-11 place-items-center rounded-full border border-white/15 text-white/85 transition hover:border-brand hover:text-brand disabled:opacity-35"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => go(active + 1)}
              disabled={active === projects.length - 1}
              aria-label="Next project"
              className="grid h-11 w-11 place-items-center rounded-full border border-white/15 text-white/85 transition hover:border-brand hover:text-brand disabled:opacity-35"
            >
              <ArrowRight className="h-4 w-4" aria-hidden />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
