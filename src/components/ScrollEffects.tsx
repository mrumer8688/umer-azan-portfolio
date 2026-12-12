"use client";

import { useEffect, useRef } from "react";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * Site-wide scroll experience:
 * - Lenis inertial smooth scrolling, synced with GSAP ScrollTrigger (skipped for reduced motion)
 * - orange scroll-progress bar (GSAP, scrubbed to page progress)
 * - cursor position for the reflective card glare
 */
export default function ScrollEffects() {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    document.documentElement.classList.add("motion-ready");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let lenis: Lenis | null = null;
    const tick = (time: number) => lenis?.raf(time * 1000);
    if (!reduce) {
      lenis = new Lenis({ duration: 1.15, smoothWheel: true, anchors: { offset: -84 } });
      lenis.on("scroll", ScrollTrigger.update);
      (window as unknown as { __lenis?: Lenis }).__lenis = lenis;
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
    }

    const onMove = (e: PointerEvent) => {
      const el = (e.target as Element | null)?.closest?.(".card, .ag-panel") as HTMLElement | null;
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${e.clientX - r.left}px`);
      el.style.setProperty("--my", `${e.clientY - r.top}px`);
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    // Progress bar follows the whole page's scroll position, with a short smoothing lag.
    const barTween = barRef.current
      ? gsap.fromTo(
          barRef.current,
          { scaleX: 0 },
          { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: reduce ? true : 0.3 } },
        )
      : null;

    // Recalculate trigger positions once fonts and images settle.
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);
    const t = window.setTimeout(refresh, 1200);

    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("load", refresh);
      window.clearTimeout(t);
      gsap.ticker.remove(tick);
      barTween?.scrollTrigger?.kill();
      barTween?.kill();
      lenis?.destroy();
      delete (window as unknown as { __lenis?: Lenis }).__lenis;
    };
  }, []);

  return (
    <div
      ref={barRef}
      aria-hidden
      style={{ transform: "scaleX(0)" }}
      className="fixed inset-x-0 top-0 z-[60] h-[3px] origin-left bg-gradient-to-r from-brand-3 via-brand to-[#ffb066] shadow-[0_0_12px_rgba(255,106,0,0.8)]"
    />
  );
}
