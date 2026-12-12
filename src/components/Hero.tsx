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
const focus = ["Web Development", "UI Implementation", "Performance Optimization", "Real-World Projects"];
const strip = [
  { href: "#projects", label: "Featured Projects" },
  { href: "#services", label: "Services" },
  { href: "#skills", label: "Skills" },
  { href: "#experience", label: "Experience" },
];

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
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: root, start: "top top", end: "bottom top", scrub: 0.6 },
        });
        tl.to(q("[data-s=intro]"), { y: desktop ? -80 : -30, opacity: 0.2 }, 0)
          .to(q("[data-s=big-a]"), { x: desktop ? -120 : -40 }, 0)
          .to(q("[data-s=big-b]"), { x: desktop ? 120 : 40 }, 0)
          .to(q("[data-s=portrait]"), { y: desktop ? 90 : 40, scale: 0.96 }, 0)
          .to(q("[data-s=key]"), { yPercent: 18, opacity: 0.4 }, 0)
          .to(q("[data-s=side]"), { y: desktop ? -60 : 0, opacity: 0.3 }, 0);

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
      className="hero-ed relative isolate overflow-hidden pt-[72px]"
    >
      {/* Warm cinematic key light behind the portrait */}
      <div aria-hidden className="absolute inset-0 -z-20">
        <div data-s="key" className="hero-key absolute inset-0 will-change-transform" />
      </div>

      <div className="hero-grid relative mx-auto max-w-7xl px-5 sm:px-8">
        {/* Visual: giant name letters behind the portrait */}
        <div className="hero-visual">
          <div aria-hidden className="hero-letters enter-fade" style={d(0.05)}>
            <span data-s="big-a" className="hero-word hero-word-a">UMER</span>
            <span data-s="big-b" className="hero-word hero-word-b">AZAN</span>
          </div>
          <div data-s="portrait" className="hero-portrait">
            <div className="enter-up absolute inset-0" style={{ "--enter-y": "40px", ...d(0.15), animationDuration: "1s" } as React.CSSProperties}>
              <Image
                src="/images/umer-portrait.webp"
                alt="Portrait of Umer Azan, Front-End Developer"
                fill
                priority
                sizes="(min-width: 1024px) 46vw, 100vw"
                className="object-contain object-bottom"
              />
            </div>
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
            <ul className="hero-focus" aria-label="Focus areas">
              {focus.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          </div>

          <span aria-hidden className="hero-divider enter-fade" style={d(0.1)} />

          <h1 id="hero-title" className="hero-title">
            <span className="hero-line"><span className="enter-up block" style={d(0.05)}>Building</span></span>
            <span className="hero-line"><span className="enter-up block" style={d(0.12)}>Modern</span></span>
            <span className="hero-line text-orange"><span className="enter-up block" style={d(0.19)}>Web</span></span>
            <span className="hero-line text-orange"><span className="enter-up block" style={d(0.26)}>Experiences</span></span>
          </h1>

          <p className="enter-up hero-desc" style={d(0.3)}>
            I design and build fast, responsive and user-focused web applications.
          </p>

          <div className="enter-up mt-7" style={d(0.36)}>
            <a href="#projects" className="btn btn-primary">
              View Projects <ArrowUpRight className="h-4 w-4" aria-hidden />
            </a>
          </div>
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

        {/* Vertical label on the right edge */}
        <div data-s="side" aria-hidden className="hero-side enter-fade" style={d(0.4)}>
          <span className="hero-side-rule" />
          <span className="hero-side-text">Portfolio / {new Date().getFullYear()}</span>
        </div>
      </div>

      {/* Bottom: bordered section strip and closing line */}
      <div className="relative z-20 mx-auto max-w-7xl px-5 pb-10 sm:px-8">
        <nav aria-label="Highlights" className="hero-strip enter-up" style={d(0.45)}>
          {strip.map((s) => (
            <a key={s.href} href={s.href}>
              {s.label}
            </a>
          ))}
        </nav>
        <a href="#contact" className="hero-cta enter-fade" style={d(0.55)}>
          <span>
            Let&apos;s work
            <br />
            together
          </span>
          <span aria-hidden className="hero-cta-rule" />
          <ArrowUpRight aria-hidden className="h-5 w-5 shrink-0" />
        </a>
      </div>
    </section>
  );
}
