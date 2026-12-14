"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * Oversized DEVELOPER PORTFOLIO wordmark (decorative, hidden from assistive tech: the text is drawn with
 * CSS content). It rises into place as the footer scrolls in (GSAP scrub, reversible), and a soft orange
 * light sweeps across the letters while it is on screen. With reduced motion everything stays still.
 */
export default function FooterWordmark() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // Run the light sweep only while the wordmark is visible.
    const io = new IntersectionObserver(([e]) => el.classList.toggle("is-live", e.isIntersecting), { threshold: 0.05 });
    io.observe(el);
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(
        el.querySelector(".fx-word"),
        { yPercent: 22, opacity: 0.15, filter: "blur(6px)" },
        {
          yPercent: 0,
          opacity: 1,
          filter: "blur(0px)",
          ease: "none",
          scrollTrigger: { trigger: el, start: "top bottom", end: "top 55%", scrub: 0.6 },
        },
      );
      gsap.fromTo(
        el.querySelector(".fx-arc"),
        { opacity: 0, scaleX: 0.6 },
        { opacity: 1, scaleX: 1, ease: "none", scrollTrigger: { trigger: el, start: "top 90%", end: "top 45%", scrub: 0.6 } },
      );
    });
    return () => {
      io.disconnect();
      mm.revert();
    };
  }, []);

  return (
    <div ref={ref} aria-hidden className="fx-mark">
      <img src="/images/footer-ridge.webp" alt="" loading="lazy" decoding="async" className="fx-ridge-back" />
      <span className="fx-word">
        <span data-t="Developer" />
        <span data-t="Portfolio" />
      </span>
      <svg className="fx-arc" viewBox="0 0 1000 200" preserveAspectRatio="none">
        <defs>
          <linearGradient id="fx-arc-g" x1="0" x2="1">
            <stop offset="0" stopColor="#ff7a1a" stopOpacity="0" />
            <stop offset="0.3" stopColor="#ff8a2a" stopOpacity="0.9" />
            <stop offset="0.55" stopColor="#ffd2a0" stopOpacity="1" />
            <stop offset="0.8" stopColor="#ff8a2a" stopOpacity="0.85" />
            <stop offset="1" stopColor="#ff7a1a" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path className="fx-arc-glow" d="M0 170 C 250 150, 420 40, 560 45 S 860 110, 1000 120" />
        <path className="fx-arc-line" d="M0 170 C 250 150, 420 40, 560 45 S 860 110, 1000 120" />
      </svg>
      <img src="/images/footer-ridge-cut.webp" alt="" loading="lazy" decoding="async" className="fx-ridge-front" />
    </div>
  );
}
