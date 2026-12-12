"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowUpRight, Mail } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import FoldText from "./rb/FoldText";
import ContourLines from "./ContourLines";
import SocialLinks from "./SocialLinks";
import { projects, site } from "@/data/site";
import { experienceStat } from "@/lib/experience";

gsap.registerPlugin(ScrollTrigger);

const ease = [0.2, 0.7, 0.2, 1] as const;

export default function Hero() {
  // Experience is computed from the real start date, so it stays accurate over time.
  const [exp, setExp] = useState(() => experienceStat(site.experienceStart));
  useEffect(() => setExp(experienceStat(site.experienceStart)), []);

  // Scroll-driven scene (GSAP ScrollTrigger, scrubbed): everything is tied to scroll position,
  // so it plays forward on the way down and reverses on the way up. Skipped for reduced motion.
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
        tl.to(q("[data-s=intro]"), { y: -90, opacity: 0.12 }, 0)
          .to(q("[data-s=line-a]"), { x: desktop ? -36 : -16 }, 0)
          .to(q("[data-s=line-b]"), { x: desktop ? 36 : 16 }, 0)
          .to(q("[data-s=portrait]"), { y: desktop ? 150 : 70, scale: 0.94 }, 0)
          .to(q("[data-s=shape]"), { rotate: 7, y: desktop ? 40 : 20 }, 0)
          .to(q("[data-s=halo]"), { opacity: 0.35, scale: 1.25 }, 0)
          .to(q("[data-s=key]"), { yPercent: 22, opacity: 0.3 }, 0)
          .to(q("[data-s=vignette]"), { opacity: 1.0 }, 0)
          .to(q("[data-s=stats]"), { y: desktop ? -70 : -20 }, 0)
          .to(q("[data-s=big-l]"), { x: desktop ? -180 : -60 }, 0)
          .to(q("[data-s=big-r]"), { x: desktop ? 180 : 60 }, 0);

        // Counters count up as their cards come into view, and back down when scrolled back.
        q<HTMLElement>("[data-count]").forEach((el) => {
          const target = Number(el.dataset.count);
          const suffix = el.dataset.suffix ?? "";
          const n = { v: 0 };
          gsap.fromTo(
            n,
            { v: 0 },
            {
              v: target,
              ease: "none",
              onUpdate: () => (el.textContent = `${Math.round(n.v)}${suffix}`),
              scrollTrigger: { trigger: el, start: "top bottom", end: "top 65%", scrub: 0.4 },
            },
          );
        });
      },
    );
    return () => mm.revert();
  }, []);
  const foldStyle = { lineHeight: "inherit", letterSpacing: "inherit" };

  return (
    <section ref={ref} id="home" aria-labelledby="hero-title" className="relative isolate overflow-hidden pt-[72px]">
      {/* Background atmosphere */}
      <div aria-hidden className="absolute inset-0 -z-10">
        {/* Cinematic key light from upper right, behind the portrait, and a soft floor vignette */}
        <div data-s="key" className="cine-key absolute inset-0 will-change-transform" />
        <div data-s="vignette" className="cine-vignette absolute inset-0 opacity-80" />
        <ContourLines className="absolute -left-10 top-0 h-[70%] w-[55%] opacity-50 [mask-image:radial-gradient(80%_80%_at_0%_30%,#000,transparent)]" />
      </div>

      <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)] items-center gap-10 px-5 pt-10 sm:px-8 lg:grid-cols-[1.15fr_1.2fr_0.42fr] lg:gap-2 xl:grid-cols-[1fr_1.35fr_0.42fr] lg:pt-4">
        {/* Intro */}
        <div data-s="intro" className="relative z-20 order-1 lg:pb-16">
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease }}
            className="ssr-reveal text-lg font-medium text-white/90 sm:text-xl"
          >
            Hello, I&apos;m {site.name}
          </motion.p>
          <h1
            id="hero-title"
            className="mt-2 text-[clamp(2.8rem,5.2vw,4.6rem)] font-extrabold leading-[0.98] tracking-[-0.03em]"
          >
            <span data-s="line-a" className="block">
              <FoldText text="Front-End" splitBy="char" hinge="top" duration={0.9} stagger={0.05} fontSize="inherit" fontWeight="inherit" color="#ffffff" style={foldStyle} />
            </span>
            <span data-s="line-b" className="block">
              <FoldText text="Developer" splitBy="char" hinge="bottom" foldStyle="blinds" duration={0.9} stagger={0.06} fontSize="inherit" fontWeight="inherit" color="#ff6a00" className="fold-glow" style={foldStyle} hoverRefold refoldRadius={120} refoldAngle={35} />
            </span>
          </h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.16, ease }}
            className="ssr-reveal mt-6 max-w-[27rem] text-[1.02rem] leading-relaxed text-white/80"
          >
            {site.intro}
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.24, ease }}
            className="ssr-reveal mt-8 flex flex-wrap gap-3"
          >
            <a href="#projects" className="btn btn-primary">
              View Projects <ArrowUpRight className="h-4 w-4" aria-hidden />
            </a>
            <a href="#contact" className="btn btn-ghost">
              Get in Touch <Mail className="h-4 w-4" aria-hidden />
            </a>
          </motion.div>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="ssr-reveal mt-8"
          >
            <SocialLinks />
          </motion.div>
        </div>

        {/* Portrait */}
        <div data-s="portrait" className="relative order-2 mx-auto w-full max-w-[34rem] lg:max-w-none">
          <div className="relative aspect-[1/1.05]">
            <div data-s="halo" aria-hidden className="absolute inset-x-[22%] bottom-[20%] top-[12%] rounded-full bg-brand/25 blur-[90px]" />
            <div data-s="shape" aria-hidden className="absolute inset-0">
            <motion.div
              aria-hidden
              initial={{ opacity: 0, scale: 0.9, skewX: -12 }}
              animate={{ opacity: 1, scale: 1, skewX: -12 }}
              transition={{ duration: 1, ease }}
              className="ssr-reveal absolute inset-x-[16%] bottom-[4%] top-[4%] rounded-[2.75rem] bg-[linear-gradient(165deg,#ff9a3c_0%,#ff6a00_40%,#b83800_85%)] [mask-image:linear-gradient(to_bottom,#000_70%,transparent_100%)]"
            >
              <div className="absolute inset-0 rounded-[inherit] bg-[radial-gradient(70%_50%_at_30%_10%,rgba(255,255,255,0.35),transparent_60%)]" />
            </motion.div>
            </div>
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.15, ease }}
              className="ssr-reveal absolute inset-0 [mask-image:linear-gradient(to_bottom,#000_80%,transparent_100%)]"
            >
              <Image
                src="/images/umer-portrait.webp"
                alt="Portrait of Umer Azan, Front-End Developer"
                fill
                priority
                sizes="(min-width: 1024px) 40vw, 90vw"
                className="object-contain object-bottom drop-shadow-[0_30px_40px_rgba(0,0,0,0.6)]"
              />
            </motion.div>
          </div>
        </div>

        {/* Stats */}
        <div data-s="stats" className="relative z-20 order-3 grid grid-cols-2 gap-4 self-center lg:grid-cols-1 lg:self-start lg:pt-8">
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, delay: 0.35, ease }}
            className="ssr-reveal card card-hover rounded-2xl border-brand/40 bg-black/60 p-5 backdrop-blur"
          >
            <p className="text-4xl font-bold tabular-nums text-white" data-count={projects.length}>
              {projects.length}
            </p>
            <p className="mt-1 text-sm leading-snug text-white/75">
              Featured
              <br />
              Projects
            </p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, delay: 0.45, ease }}
            className="ssr-reveal rounded-2xl bg-[#f6f1ec] p-5 text-black shadow-[0_20px_40px_-24px_rgba(0,0,0,0.8)] [animation-delay:-3s]"
          >
            <p
              className="text-4xl font-bold tabular-nums"
              suppressHydrationWarning
              data-count={parseInt(exp.value, 10)}
              data-suffix={exp.value.replace(/^\d+/, "")}
            >
              {exp.value}
            </p>
            <p className="mt-1 text-sm leading-snug text-black/70" suppressHydrationWarning>
              {exp.label.split(" ")[0]}
              <br />
              {exp.label.split(" ").slice(1).join(" ")}
            </p>
          </motion.div>
        </div>
      </div>

      {/* Large decorative typography */}
      <div className="relative z-10 mx-auto mt-6 max-w-[90rem] overflow-hidden px-4 pb-4 lg:-mt-14">
        <motion.div
          className="ssr-reveal"
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.3, ease }}
        >
          <div aria-hidden className="pointer-events-none flex flex-col md:flex-row md:items-end md:justify-between md:gap-6">
            <span data-s="big-l" className="big-type pb-[0.08em] text-[18vw] md:text-[min(8.6vw,8.9rem)]">developer</span>
            <span data-s="big-r" className="big-type self-end pb-[0.08em] text-[18vw] md:text-[min(8.6vw,8.9rem)]">portfolio</span>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
