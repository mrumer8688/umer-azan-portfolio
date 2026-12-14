"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { sceneOf } from "@/lib/scene";

gsap.registerPlugin(ScrollTrigger);

type Props = {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  /** Kept for API compatibility; Phase 5 reveals are deliberately calm (no blur, scale or tilt). */
  blur?: number;
  scale?: number;
  stagger?: number;
  tilt?: number;
  direction?: "vertical" | "horizontal";
  reverse?: boolean;
  role?: string;
  "aria-label"?: string;
};

/**
 * Scroll-tied reveal (GSAP ScrollTrigger scrub): the block rises a little and fades up as it enters,
 * and reverses when scrolled back. `delay` staggers siblings by shifting their scroll window slightly.
 * Rendered fully visible on the server; GSAP sets the start state only when JS runs and motion is allowed.
 */
export default function Reveal({ y = 40, delay = 0, children, className, role, "aria-label": ariaLabel }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const rise = Math.min(Math.abs(y), 36); // never a big jump, so text stays readable while moving
    const shift = Math.round(delay * 60); // px of scroll per unit of delay
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(
        el,
        { y: rise, opacity: 0.12 },
        {
          y: 0,
          opacity: 1,
          ease: "none",
          scrollTrigger: { trigger: el, start: `top+=${shift} 94%`, end: `top+=${shift} 68%`, scrub: 0.6, pinnedContainer: sceneOf(el) },
        },
      );
    });
    return () => mm.revert();
  }, [y, delay]);

  return (
    <div ref={ref} data-reveal="" className={className} role={role} aria-label={ariaLabel}>
      {children}
    </div>
  );
}
