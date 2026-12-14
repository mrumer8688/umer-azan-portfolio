"use client";

import { Fragment, useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { sceneOf } from "@/lib/scene";
import { Bot, CodeXml, Layers } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const cards = [
  { n: "01", icon: CodeXml, title: "Front-End Focus", text: "Interfaces built with HTML5, CSS3, JavaScript, React.js, Next.js and Tailwind CSS." },
  { n: "02", icon: Layers, title: "MERN Stack", text: "Full-stack web applications with MongoDB, Mongoose, Express.js, React.js and Node.js.", hot: true },
  { n: "03", icon: Bot, title: "AI-Assisted Development", text: "Prompt engineering and agentic AI development as part of how I build for the web." },
];

/** Keeps each word whole, so FRONT-END never breaks at the hyphen. */
function Whole({ text }: { text: string }) {
  return (
    <>
      {text.split(" ").map((w, i) => (
        <Fragment key={i}>
          {i > 0 && " "}
          <span className="whitespace-nowrap">{w}</span>
        </Fragment>
      ))}
    </>
  );
}

/**
 * The three About cards, larger, with a scroll-driven entrance (GSAP scrub, reverses on the way up):
 * each card rises and straightens from a slight tilt in turn, its top bar draws across, and its icon
 * and number settle in. Transform and opacity only, so no layout shift; nothing moves with reduced motion.
 */
export default function AboutCards() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const mm = gsap.matchMedia();
    mm.add({ motion: "(prefers-reduced-motion: no-preference)", wide: "(min-width: 1024px)" }, (ctx) => {
      const { motion, wide } = ctx.conditions as { motion: boolean; wide: boolean };
      if (!motion) return;
      const slots = gsap.utils.toArray<HTMLElement>(".about-card-slot", root);
      slots.forEach((slot, i) => {
        const card = slot.querySelector(".about-card");
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: wide ? root : slot,
            start: wide ? `top+=${i * 50} 92%` : "top 95%",
            end: wide ? `top+=${i * 50} 45%` : "top 60%",
            scrub: 0.7,
            pinnedContainer: sceneOf(root),
          },
        });
        // 3D fan: cards come out of depth turned toward the middle and close into a row.
        const side = wide ? i - 1 : i % 2 ? 1 : -1;
        const m = wide ? 1 : 0.6;
        tl.fromTo(
          card,
          { y: 120 * m, z: -320 * m, rotateY: side * 32 * m || -10 * m, rotateX: 18 * m, opacity: 0.1, transformPerspective: wide ? 1200 : 800, transformOrigin: "50% 100%" },
          { y: 0, z: 0, rotateY: 0, rotateX: 0, opacity: 1 },
          0,
        )
          .fromTo(slot.querySelector(".about-card-bar"), { scaleX: 0 }, { scaleX: 1 }, 0.35)
          .fromTo(slot.querySelector(".about-card-icon"), { scale: 0.4, rotate: -25, opacity: 0 }, { scale: 1, rotate: 0, opacity: 1 }, 0.3)
          .fromTo(slot.querySelector(".about-card-num"), { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1 }, 0.4);
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <div ref={ref} className="about-cards">
      {cards.map((c, i) => (
        <div key={c.n} className={`about-card-slot slot-${i + 1}`}>
          <article className={`about-card ${c.hot ? "is-hot" : ""}`}>
            <span aria-hidden className="about-card-bar" />
            <div className="flex items-start justify-between gap-4">
              <c.icon className="about-card-icon" strokeWidth={1.8} aria-hidden />
              {/* Decorative number drawn as CSS content, so it is not read out */}
              <span aria-hidden data-n={c.n} className="deco-num about-card-num" />
            </div>
            <h3 className="about-card-title">
              <Whole text={c.title} />
            </h3>
            <p className="about-card-text">{c.text}</p>
          </article>
        </div>
      ))}
    </div>
  );
}
