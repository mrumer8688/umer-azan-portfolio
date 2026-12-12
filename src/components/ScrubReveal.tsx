"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

type Props = {
  children: React.ReactNode;
  className?: string;
  role?: string;
  "aria-label"?: string;
  /** Rise distance in px. */
  y?: number;
  /** Scroll window over which the children settle in. */
  start?: string;
  end?: string;
};

/**
 * Children settle in one after another, tied to scroll position (scrub), and reverse on the way up.
 * Content is fully visible without JS and with reduced motion; GSAP only sets the start state when it runs.
 */
export default function ScrubReveal({ children, className, y = 24, start = "top 88%", end = "top 55%", ...rest }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(
        root.children,
        { y, opacity: 0.15 },
        { y: 0, opacity: 1, ease: "none", stagger: 0.08, scrollTrigger: { trigger: root, start, end, scrub: 0.6 } },
      );
    });
    return () => mm.revert();
  }, [y, start, end]);
  return (
    <div ref={ref} className={className} {...rest}>
      {children}
    </div>
  );
}
