"use client";

import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { projects, site } from "@/data/site";
import { experienceStat } from "@/lib/experience";

gsap.registerPlugin(ScrollTrigger);

// Editorial hero (reference: "Umer.dev Portfolio: Modern Web Experiences").
const strip = [
  { href: "#projects", label: "Featured Projects" },
  { href: "#services", label: "Services" },
  { href: "#skills", label: "Skills" },
  { href: "#experience", label: "Experience" },
];

// Each letter of the name is its own 3D piece, so scrolling can scatter them in depth.
const letters = (word: string, offset: number) =>
  word.split("").map((c, i) => (
    <span key={i} className="hero-ch" data-ch={offset + i}>
      {c}
    </span>
  ));

// Camera push: depth (px), tilt (deg) and lift (px) each letter travels to as the hero scrolls away.
const CH_Z = [170, -130, 230, -90, -210, 150, -170, 250];
const CH_RX = [-22, 16, -12, 26, 18, -24, 13, -16];
const CH_Y = [-34, 22, -52, 12, 42, -22, 32, -44];

export default function Hero() {
  // Experience is computed from the real start date, so it stays accurate over time.
  const [exp, setExp] = useState(() => experienceStat(site.experienceStart));
  useEffect(() => setExp(experienceStat(site.experienceStart)), []);

  // Scroll-driven scene (GSAP ScrollTrigger, scrubbed): plays forward on the way down and
  // reverses on the way up. Skipped entirely for reduced motion.
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const q = gsap.utils.selector(root);
    const mm = gsap.matchMedia();
    mm.add(
      { motion: "(prefers-reduced-motion: no-preference)", desktop: "(min-width: 1024px)" },
      (ctx) => {
        const { motion: ok, desktop } = ctx.conditions as { motion: boolean; desktop: boolean };
        if (!ok) return;
        const pin = desktop && window.innerHeight >= 700;
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          // Desktop: the hero holds still for a short while (pinned) so the camera push plays in view.
          scrollTrigger: pin
            ? { trigger: root, start: "top top", end: "+=85%", pin: true, anticipatePin: 1, scrub: 0.6, refreshPriority: 100 }
            : { trigger: root, start: "top top", end: "bottom top", scrub: 0.6 },
        });
        const m = desktop ? 1.35 : 0.6;
        const chIndex = (el: HTMLElement) => Number(el.dataset.ch ?? 0);
        // 3D camera push: the copy tips back into depth, the portrait comes forward,
        // the name's letters scatter in depth (front and outline copies move together).
        tl.to(q("[data-s=intro]"), { y: desktop ? -70 : -30, z: -220 * m, rotateX: 22 * m, opacity: 0.15, transformPerspective: 1000, transformOrigin: "50% 0%" }, 0)
          .to(q("[data-s=big-a]"), { x: desktop ? 60 : 20 }, 0)
          // AZAN starts under "ER" of UMER and slides back under UMER as you scroll (reverses on the way up)
          .to(q("[data-s=big-b]"), { x: (_i: number, el: HTMLElement) => -el.offsetWidth * 0.55 }, 0)
          .to(q(".hero-ch"), {
            z: (_i: number, el: HTMLElement) => CH_Z[chIndex(el)] * m,
            rotateX: (_i: number, el: HTMLElement) => CH_RX[chIndex(el)] * m,
            y: (_i: number, el: HTMLElement) => CH_Y[chIndex(el)] * m,
          }, 0)
          .to(q("[data-s=portrait]"), { y: desktop ? 70 : 30, z: 90 * m, rotateY: -7 * m, transformPerspective: 1200 }, 0)
          .to(q("[data-s=key]"), { yPercent: 18, opacity: 0.4 }, 0)
          .to(q("[data-s=side]"), { y: desktop ? -60 : 0, rotateY: 70, opacity: 0.3, transformPerspective: 800 }, 0);

        // Counters count up as they come into view, and back down when scrolled back.
        q<HTMLElement>("[data-count]").forEach((el) => {
          // Already on screen at load: keep the real number instead of starting from 0.
          if (el.getBoundingClientRect().top < window.innerHeight) return;
          const target = Number(el.dataset.count);
          const suffix = el.dataset.suffix ?? "";
          const pad = Number(el.dataset.pad ?? 0);
          const n = { v: 0 };
          gsap.fromTo(
            n,
            { v: 0 },
            {
              v: target,
              ease: "none",
              onUpdate: () => (el.textContent = `${String(Math.round(n.v)).padStart(pad, "0")}${suffix}`),
              scrollTrigger: { trigger: el, start: "top bottom", end: "top 70%", scrub: 0.4 },
            },
          );
        });
      },
    );
    return () => mm.revert();
  }, []);

  const d = (s: number) => ({ "--enter-delay": `${s}s` }) as React.CSSProperties;

  return (
    <section
      ref={ref}
      id="home"
      aria-labelledby="hero-title"
      // Entrances start partly visible, so the main content paints (and counts for LCP) immediately.
      style={{ "--enter-o": "0.35" } as React.CSSProperties}
      className="hero-ed relative isolate overflow-hidden pt-[80px]"
    >
      {/* Warm cinematic key light behind the portrait */}
      <div aria-hidden className="absolute inset-0 -z-20">
        <div data-s="key" className="hero-key absolute inset-0 will-change-transform" />
      </div>

      <div className="hero-grid relative mx-auto max-w-7xl px-5 sm:px-8">
        {/* Visual: giant name letters behind the portrait */}
        <div className="hero-visual">
          <div aria-hidden className="hero-letters enter-fade" style={d(0.05)}>
            <span data-s="big-a" className="hero-word hero-word-a">{letters("UMER", 0)}</span>
            <span data-s="big-b" className="hero-word hero-word-b">{letters("AZAN", 4)}</span>
          </div>
          <div data-s="portrait" className="hero-portrait">
            <div className="enter-up absolute inset-0" style={{ "--enter-y": "40px", ...d(0.15), animationDuration: "1s" } as React.CSSProperties}>
              <Image
                src="/images/umer-portrait.webp"
                alt="Portrait of Umer Azan, Front-End Developer"
                fill
                priority
                sizes="(min-width: 1024px) 60vw, 120vw"
                className="object-contain object-bottom"
              />
            </div>
          </div>
          <div aria-hidden className="hero-letters hero-letters-ghost enter-fade" style={d(0.05)}>
            <span data-s="big-a" className="hero-word hero-word-a">{letters("UMER", 0)}</span>
            <span data-s="big-b" className="hero-word hero-word-b">{letters("AZAN", 4)}</span>
          </div>
        </div>

        {/* Text column */}
        <div data-s="intro" className="hero-copy relative z-20">
          <div className="enter-up" style={d(0)}>
            <p className="sr-only">{site.name}</p>
            <p className="hero-role">
              Front-End Developer
              <br />
              &amp; UI Implementer
            </p>
          </div>

          <h1 id="hero-title" className="hero-title">
            <span className="hero-line"><span className="enter-up block" style={d(0.05)}>Building</span></span>
            <span className="hero-line"><span className="enter-up block" style={d(0.12)}>Modern</span></span>
            <span className="hero-line text-orange"><span className="enter-up block" style={d(0.19)}>Web</span></span>
            <span className="hero-line text-orange"><span className="enter-up block" style={d(0.26)}>Experiences</span></span>
          </h1>

          <p className="enter-up hero-desc" style={d(0.3)}>
            I design and build fast, responsive and user-focused web applications.
          </p>

          <div className="enter-up mt-9" style={d(0.36)}>
            <a href="#projects" className="btn btn-primary">
              View Projects <ArrowUpRight className="h-4 w-4" aria-hidden />
            </a>
          </div>

          {/* Real stats only: project count from the data, experience from the start date */}
          <dl className="hero-stats enter-fade" style={d(0.5)}>
            <div>
              <dt className="sr-only">Featured projects</dt>
              <dd data-count={projects.length} data-pad={2}>{String(projects.length).padStart(2, "0")}</dd>
              <dd aria-hidden>Featured Projects</dd>
            </div>
            <div>
              <dt className="sr-only" suppressHydrationWarning>{exp.label}</dt>
              <dd
                suppressHydrationWarning
                data-count={parseInt(exp.value, 10)}
                data-suffix={exp.value.replace(/^\d+/, "")}
              >
                {exp.value}
              </dd>
              <dd aria-hidden suppressHydrationWarning>{exp.label}</dd>
            </div>
          </dl>
        </div>


        {/* Vertical label on the right edge */}
        <div data-s="side" aria-hidden className="hero-side enter-fade" style={d(0.4)}>
          <span className="hero-side-rule" />
          <span className="hero-side-text">Portfolio</span>
        </div>
      </div>

      {/* Bottom: bordered section strip */}
      <div className="relative z-20 mx-auto max-w-7xl px-5 pb-10 sm:px-8">
        <nav aria-label="Highlights" className="hero-strip enter-up" style={d(0.45)}>
          {strip.map((s) => (
            <a key={s.href} href={s.href}>
              {s.label}
            </a>
          ))}
        </nav>
      </div>
    </section>
  );
}
