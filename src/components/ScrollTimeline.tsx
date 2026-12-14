"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * Scroll-drawn timelines for the Experience and Education cards.
 * Each `[data-tl]` list gets its orange line drawn in step with scroll (scrub), and every entry
 * brightens as the line reaches it. Scrolling up reverses it. No pinning.
 * Without JS or with reduced motion, the static markup already shows the full line and all entries.
 */
export default function ScrollTimeline({ children, className }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const m = window.innerWidth < 768 ? 0.6 : 1;
      // Cards settle in gently as they enter, tied to scroll rather than played once.
      gsap.utils.toArray<HTMLElement>("[data-tl-card]", root).forEach((card) => {
        gsap.fromTo(
          card,
          // 3D: the panel comes forward out of depth, tipped back, and stands up square.
          { y: 80 * m, z: -380 * m, rotateX: 22 * m, opacity: 0.2, transformPerspective: m < 1 ? 800 : 1200, transformOrigin: "50% 100%" },
          { y: 0, z: 0, rotateX: 0, opacity: 1, ease: "power1.out", scrollTrigger: { trigger: card, start: "top 96%", end: "top 55%", scrub: 0.6 } },
        );
      });

      gsap.utils.toArray<HTMLElement>("[data-tl]", root).forEach((ol) => {
        const fill = ol.querySelector("[data-tl-fill]");
        const items = Array.from(ol.querySelectorAll<HTMLElement>(":scope > ol > li"));
        // Timeline measured in pixels, so an entry lights up exactly when the line reaches its dot.
        const length = () => Math.max(1, ol.offsetHeight);
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: ol, start: "top 72%", end: "bottom 50%", scrub: 0.6, invalidateOnRefresh: true },
        });
        tl.fromTo(fill, { scaleY: 0 }, { scaleY: 1, duration: length }, 0);
        items.forEach((li) => {
          const at = () => li.offsetTop;
          const span = () => Math.min(140, li.offsetHeight);
          tl.fromTo(
            li.querySelector("[data-tl-dot]"),
            { scale: 0.5, backgroundColor: "rgba(255,255,255,0.18)", boxShadow: "0 0 0 0px rgba(255,106,0,0)" },
            { scale: 1, backgroundColor: "#f36b18", boxShadow: "0 0 0 5px rgba(243,107,24,0.18)", duration: 40 },
            at(),
          ).fromTo(
            li.querySelector("[data-tl-body]"),
            { opacity: 0.3, y: 14 },
            { opacity: 1, y: 0, duration: span() },
            at(),
          );
        });
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
