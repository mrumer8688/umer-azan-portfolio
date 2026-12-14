"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * Oversized PORTFOLIO wordmark: real text in Anton with an orange-to-dark gradient. It rises into place as
 * the footer scrolls in (GSAP scrub, reversible; transform and opacity only, so no layout shift), and a slow
 * orange light sweeps across the letters while they are on screen. With reduced motion it stays still.
 * Decorative (the word repeats the page's purpose), so it is hidden from assistive tech.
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
        el.querySelector(".fo-word"),
        // 3D: the word lies flat on the floor and stands up as the footer arrives.
        { yPercent: 30, rotateX: 80, z: -200, opacity: 0.3, transformPerspective: 900, transformOrigin: "50% 100%" },
        { yPercent: 0, rotateX: 0, z: 0, opacity: 1, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom bottom", scrub: 0.6 } },
      );
      gsap.fromTo(
        el.querySelector(".fo-word"),
        { "--reveal": "0%" },
        { "--reveal": "100%", ease: "none", scrollTrigger: { trigger: el, start: "top 98%", end: "bottom bottom", scrub: 0.6 } },
      );
    });
    return () => {
      io.disconnect();
      mm.revert();
    };
  }, []);

  return (
    <div ref={ref} aria-hidden="true" className="fo-mark">
      <p className="fo-word">
        Portfolio
        <span className="fo-shine">Portfolio</span>
      </p>
    </div>
  );
}
