"use client";

import Image from "next/image";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowUpRight, Mail } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import FoldText from "./rb/FoldText";
import ContourLines from "./ContourLines";
import SocialLinks from "./SocialLinks";
import { projects, site } from "@/data/site";
import { experienceStat } from "@/lib/experience";

const ease = [0.2, 0.7, 0.2, 1] as const;

export default function Hero() {
  // Experience is computed from the real start date, so it stays accurate over time.
  const [exp, setExp] = useState(() => experienceStat(site.experienceStart));
  useEffect(() => setExp(experienceStat(site.experienceStart)), []);

  // Scroll-linked motion: portrait drifts, giant words split apart, intro lifts away.
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const portraitY = useTransform(scrollYProgress, [0, 1], [0, 140]);
  const shapeRotate = useTransform(scrollYProgress, [0, 1], [0, 6]);
  const introY = useTransform(scrollYProgress, [0, 1], [0, -80]);
  const introOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0.15]);
  const leftX = useTransform(scrollYProgress, [0, 1], [0, -160]);
  const rightX = useTransform(scrollYProgress, [0, 1], [0, 160]);
  const statsY = useTransform(scrollYProgress, [0, 1], [0, -60]);
  const foldStyle = { lineHeight: "inherit", letterSpacing: "inherit" };

  return (
    <section ref={ref} id="home" aria-labelledby="hero-title" className="relative isolate overflow-hidden pt-[72px]">
      {/* Background atmosphere */}
      <div aria-hidden className="absolute inset-0 -z-10">
        <div className="animate-drift absolute -left-40 top-10 h-[34rem] w-[34rem] rounded-full bg-brand/20 blur-[120px]" />
        <div className="animate-drift absolute -right-32 top-40 h-[28rem] w-[28rem] rounded-full bg-brand-3/20 blur-[120px] [animation-delay:-6s]" />
        <ContourLines className="absolute -left-10 top-0 h-[70%] w-[55%] opacity-50 [mask-image:radial-gradient(80%_80%_at_0%_30%,#000,transparent)]" />
        <ContourLines className="absolute -right-10 bottom-24 h-[45%] w-[40%] opacity-40 [mask-image:radial-gradient(80%_80%_at_100%_80%,#000,transparent)]" />
      </div>

      <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)] items-center gap-10 px-5 pt-10 sm:px-8 lg:grid-cols-[1fr_1.35fr_0.42fr] lg:gap-2 lg:pt-4">
        {/* Intro */}
        <motion.div style={{ y: introY, opacity: introOpacity }} className="relative z-20 order-1 lg:pb-16">
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease }}
            className="ssr-reveal text-lg font-medium text-white/90 sm:text-xl"
          >
            Hello, I&apos;m {site.firstName}
          </motion.p>
          <h1
            id="hero-title"
            className="mt-2 text-[clamp(2.8rem,5.2vw,4.6rem)] font-extrabold leading-[0.98] tracking-[-0.03em]"
          >
            <span className="block">
              <FoldText text="Front-End" splitBy="char" hinge="top" duration={0.9} stagger={0.05} fontSize="inherit" fontWeight="inherit" color="#ffffff" style={foldStyle} />
            </span>
            <span className="block">
              <FoldText text="Developer" splitBy="char" hinge="bottom" foldStyle="blinds" duration={0.9} stagger={0.06} fontSize="inherit" fontWeight="inherit" color="#ff6a00" className="fold-glow" style={foldStyle} hoverRefold refoldRadius={120} refoldAngle={35} />
            </span>
          </h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.16, ease }}
            className="ssr-reveal mt-6 max-w-[27rem] text-[1.02rem] leading-relaxed text-white/80"
          >
            {site.intro} I work with React.js, Next.js and the MERN stack.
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
        </motion.div>

        {/* Portrait */}
        <motion.div style={{ y: portraitY }} className="relative order-2 mx-auto w-full max-w-[34rem] lg:max-w-none">
          <div className="relative aspect-[1/1.05]">
            <div aria-hidden className="absolute inset-x-[22%] bottom-[20%] top-[12%] rounded-full bg-brand/45 blur-[90px]" />
            <motion.div
              aria-hidden
              style={{ rotate: shapeRotate }}
              initial={{ opacity: 0, scale: 0.9, skewX: -12 }}
              animate={{ opacity: 1, scale: 1, skewX: -12 }}
              transition={{ duration: 1, ease }}
              className="ssr-reveal absolute inset-x-[16%] bottom-[4%] top-[4%] rounded-[2.75rem] bg-[linear-gradient(165deg,#ff9a3c_0%,#ff6a00_40%,#b83800_85%)] [mask-image:linear-gradient(to_bottom,#000_70%,transparent_100%)]"
            >
              <div className="absolute inset-0 rounded-[inherit] bg-[radial-gradient(70%_50%_at_30%_10%,rgba(255,255,255,0.35),transparent_60%)]" />
            </motion.div>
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
        </motion.div>

        {/* Stats */}
        <motion.div style={{ y: statsY }} className="relative z-20 order-3 grid grid-cols-2 gap-4 self-center lg:grid-cols-1 lg:self-start lg:pt-8">
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, delay: 0.35, ease }}
            className="ssr-reveal card card-hover animate-floaty rounded-2xl border-brand/40 bg-black/60 p-5 backdrop-blur"
          >
            <p className="text-4xl font-bold text-white">{projects.length}</p>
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
            className="ssr-reveal animate-floaty rounded-2xl bg-[#f6f1ec] p-5 text-black shadow-[0_25px_60px_-20px_rgba(255,106,0,0.5)] [animation-delay:-3s]"
          >
            <p className="text-4xl font-bold" suppressHydrationWarning>
              {exp.value}
            </p>
            <p className="mt-1 text-sm leading-snug text-black/70" suppressHydrationWarning>
              {exp.label.split(" ")[0]}
              <br />
              {exp.label.split(" ").slice(1).join(" ")}
            </p>
          </motion.div>
        </motion.div>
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
            <motion.span style={{ x: leftX }} className="big-type pb-[0.08em] text-[18vw] md:text-[min(8.6vw,8.9rem)]">developer</motion.span>
            <motion.span style={{ x: rightX }} className="big-type self-end pb-[0.08em] text-[18vw] md:text-[min(8.6vw,8.9rem)]">portfolio</motion.span>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
