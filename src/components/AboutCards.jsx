"use client";

import { Fragment, useRef } from "react";
import { gsap } from "gsap";
import { useCardDeck } from "./CardDeck";
import { Bot, CodeXml, Layers } from "lucide-react";

const cards = [
  { n: "01", icon: CodeXml, title: "Front-End Focus", text: "Interfaces built with HTML5, CSS3, JavaScript, React.js, Next.js and Tailwind CSS." },
  { n: "02", icon: Layers, title: "MERN Stack", text: "Full-stack web applications with MongoDB, Mongoose, Express.js, React.js and Node.js.", hot: true },
  { n: "03", icon: Bot, title: "AI-Assisted Development", text: "Prompt engineering and agentic AI development as part of how I build for the web." },
];

/** Keeps each word whole, so FRONT-END never breaks at the hyphen. */
function Whole({ text }) {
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
 * The three About cards, brought in one at a time by scroll (see CardDeck): each card rises
 * fully into place, its top bar draws across, and its icon and number settle in. Transform and opacity only, so no layout shift; nothing moves with reduced motion.
 */
// While each card comes in: its top bar draws across, its icon spins in and its number rises.
const extras = (card, tl, at) => {
  tl.fromTo(card.querySelector(".about-card-bar"), { scaleX: 0 }, { scaleX: 1, duration: 0.6, ease: "power2.out" }, at + 0.35)
    .fromTo(card.querySelector(".about-card-icon"), { scale: 0.4, rotate: -25, opacity: 0 }, { scale: 1, rotate: 0, opacity: 1, duration: 0.6 }, at + 0.3)
    .fromTo(card.querySelector(".about-card-num"), { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.6 }, at + 0.4);
};

export default function AboutCards() {
  const ref = useRef(null);

  useCardDeck(ref, ".about-card", extras, { priority: 80 });

  return (
    <div ref={ref} style={{ display: "flow-root" }}>
    <div className="about-cards">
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
    </div>
  );
}
