"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export type DepthPreset = "flip" | "swing" | "fan" | "hinge";

type Props = {
  children: React.ReactNode;
  /** Which pieces inside move (CSS selector, relative to this wrapper). */
  items: string;
  preset: DepthPreset;
  className?: string;
  /** Px of scroll between one piece and the next. */
  step?: number;
};

/**
 * Scroll-driven 3D entrance for a group of pieces (GSAP scrub, reverses on the way up).
 * - flip: words stand up from lying flat (hinged on their baseline)
 * - swing: pieces swing in around their left edge like opening doors
 * - fan: cards come out of depth fanned around the middle one and close into a row
 * - hinge: cards fold down from their top edge like a deck being laid out
 * Each piece's start pose is set only when JS runs and motion is allowed, so the server
 * render and reduced motion show everything flat and still. Transform and opacity only.
 */
export default function Depth({ children, items, preset, className, step = 70 }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const mm = gsap.matchMedia();
    mm.add({ motion: "(prefers-reduced-motion: no-preference)", small: "(max-width: 767px)" }, (ctx) => {
      const { motion, small } = ctx.conditions as { motion: boolean; small: boolean };
      if (!motion) return;
      const els = gsap.utils.toArray<HTMLElement>(items, root);
      const m = small ? 0.6 : 1;
      const mid = (els.length - 1) / 2;
      els.forEach((el, i) => {
        // On phones cards sit in one column: each one gets its own window as it arrives.
        const own = small && (preset === "fan" || preset === "hinge");
        const shift = own ? 0 : i * step * m;
        const from: gsap.TweenVars = { opacity: 0, transformPerspective: small ? 800 : 1200 };
        if (preset === "flip") Object.assign(from, { rotateX: -92, y: 30 * m, z: -120 * m, transformOrigin: "50% 100%" });
        if (preset === "swing") Object.assign(from, { rotateY: 75 * m, z: -160 * m, transformOrigin: "0% 50%" });
        if (preset === "fan") {
          const side = small ? (i % 2 ? 1 : -1) : i - mid;
          Object.assign(from, { rotateY: side * 30 * m, rotateX: 16 * m, z: -320 * m, y: 120 * m, transformOrigin: "50% 100%" });
        }
        if (preset === "hinge") Object.assign(from, { rotateX: 75 * m, z: -220 * m, y: 60 * m, transformOrigin: "50% 0%" });
        gsap.fromTo(el, from, {
          rotateX: 0,
          rotateY: 0,
          z: 0,
          y: 0,
          opacity: 1,
          ease: "power1.out",
          scrollTrigger: {
            trigger: own ? el : root,
            start: `top+=${shift} 95%`,
            end: `top+=${shift} ${preset === "flip" ? 62 : 52}%`,
            scrub: 0.6,
          },
        });
      });
    });
    return () => mm.revert();
  }, [items, preset, step]);

  return (
    <div ref={ref} data-depth={preset} className={className}>
      {children}
    </div>
  );
}
