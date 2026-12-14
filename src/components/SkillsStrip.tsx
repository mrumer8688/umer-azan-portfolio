"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * Decorative two-row strip of the same skill names listed above it.
 * It moves only with scroll (GSAP ScrollTrigger scrub): down slides the rows apart, up reverses them.
 * Hidden from assistive tech, because the skill list above is the accessible version.
 * With reduced motion or no JS it simply stays still.
 */
export default function SkillsStrip({ names }: { names: string[] }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const mm = gsap.matchMedia();
    mm.add(
      { ok: "(prefers-reduced-motion: no-preference)", small: "(max-width: 767px)" },
      (ctx) => {
        const { ok, small } = ctx.conditions as { ok: boolean; small: boolean };
        if (!ok) return;
        // Gentle travel in pixels (well under the scroll distance), so names stay readable; less on phones.
        const travel = () => (small ? 180 : Math.min(window.innerWidth * 0.4, 640));
        const st = { trigger: root, start: "top bottom", end: "bottom top", scrub: 0.8, invalidateOnRefresh: true };
        gsap.fromTo(root.querySelector("[data-row=a]"), { x: 0 }, { x: () => -travel(), ease: "none", scrollTrigger: st });
        gsap.fromTo(root.querySelector("[data-row=b]"), { x: () => -travel() }, { x: 0, ease: "none", scrollTrigger: { ...st } });
      },
    );
    return () => mm.revert();
  }, []);

  // Two copies per row so the row is always wider than the screen while it moves.
  const row = [...names, ...names];
  const Item = ({ n, i, outline }: { n: string; i: number; outline: boolean }) => (
    <span className="inline-flex items-center gap-[0.5em] pr-[0.5em]" key={n + i}>
      <span className={outline ? "skill-outline" : "skill-faint"} data-t={n} />
      <span className="text-[0.45em] text-brand/70">✦</span>
    </span>
  );

  return (
    <div ref={ref} aria-hidden className="pointer-events-none mt-14 select-none overflow-hidden sm:mt-16">
      <div className="space-y-1 whitespace-nowrap text-[clamp(1.9rem,4.6vw,4.2rem)] font-display uppercase leading-[1.1] tracking-[0.02em]">
        <div data-row="a" className="flex w-max will-change-transform">
          {row.map((n, i) => (
            <Item key={"a" + i} n={n} i={i} outline={i % 2 === 1} />
          ))}
        </div>
        <div data-row="b" className="flex w-max will-change-transform">
          {[...row].reverse().map((n, i) => (
            <Item key={"b" + i} n={n} i={i} outline={i % 2 === 0} />
          ))}
        </div>
      </div>
    </div>
  );
}
