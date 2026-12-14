"use client";

import { useEffect, useRef } from "react";

/**
 * Fixed WebGL layer behind the page. Three.js is loaded only after the page has painted
 * (idle time), so the first screen stays as fast as before. Off for reduced motion, data-saver
 * and browsers without WebGL; lighter on phones and low-power devices.
 */
export default function WebGLStage() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = ref.current;
    if (!host) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const nav = navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number };
    if (nav.connection?.saveData) return;
    const probe = document.createElement("canvas");
    if (!(probe.getContext("webgl2") || probe.getContext("webgl"))) return;

    const small = window.innerWidth < 768;
    const weak = (nav.hardwareConcurrency ?? 8) <= 4 || (nav.deviceMemory ?? 8) <= 4;
    const count = small || weak ? 1400 : 4200;
    const dpr = Math.min(window.devicePixelRatio || 1, small ? 1.5 : 1.75);

    let dispose: (() => void) | undefined;
    let cancelled = false;
    const start = () =>
      Promise.all([import("./webgl/particles"), import("./webgl/hero"), import("./webgl/projects"), import("./webgl/footer")]).then(([{ startParticles }, { startHero }, { startProjects }, { startFooterWord }]) => {
        if (cancelled) return;
        const stage = startParticles(host, { count, dpr });
        const stopHero = startHero(stage.addLayer, dpr);
        const stopFooter = startFooterWord(stage.addLayer, small || weak ? 2500 : 6000);
        let stopProjects: (() => void) | undefined;
        startProjects(stage.addLayer).then((stop) => {
          if (cancelled) stop();
          else stopProjects = stop;
        });
        dispose = () => {
          stopFooter();
          stopProjects?.();
          stopHero();
          stage.dispose();
        };
      });
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
    const kick = () => (w.requestIdleCallback ? w.requestIdleCallback(start, { timeout: 2000 }) : window.setTimeout(start, 600));
    if (document.readyState === "complete") kick();
    else window.addEventListener("load", kick, { once: true });

    return () => {
      cancelled = true;
      window.removeEventListener("load", kick);
      dispose?.();
    };
  }, []);

  return <div ref={ref} aria-hidden className="webgl-stage pointer-events-none fixed inset-0 -z-[5]" />;
}
