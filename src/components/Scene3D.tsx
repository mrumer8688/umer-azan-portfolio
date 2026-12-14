"use client";

import { useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * Site-wide 3D scroll stage (Phase 1 foundation).
 *
 * Every top-level block of the page (each section of <main>, plus the footer) is a "stage":
 * - entering: it rises out of depth, tipped back like a floor (origin at its top edge) and
 *   straightens as its top edge reaches ~30% of the viewport;
 * - leaving: once its bottom edge passes ~55% of the viewport it tips the other way
 *   (origin at its bottom edge) and sinks back into depth while fading.
 * Everything is tied to the scroll position, so scrolling up plays it backwards.
 *
 * Positions come from one measurement per refresh (no layout reads while scrolling), and a
 * stage at rest gets no transform at all, so anchors, focus rings and the other scroll
 * triggers inside it measure normally. Reduced motion: nothing runs.
 */
type Stage = { el: HTMLElement; top: number; bottom: number; first: boolean; last: boolean; active: boolean };

const ease = gsap.parseEase("power2.out");
const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

export default function Scene3D() {
  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(
      { motion: "(prefers-reduced-motion: no-preference)", small: "(max-width: 767px)" },
      (ctx) => {
        const { motion, small } = ctx.conditions as { motion: boolean; small: boolean };
        if (!motion) return;

        // Depth settings: calmer on phones.
        const cfg = small
          ? { persp: 900, inRot: 10, inY: 50, inZ: -120, outRot: 7, outZ: -140, inO: 0.4, outO: 0.35 }
          : { persp: 1300, inRot: 18, inY: 90, inZ: -260, outRot: 12, outZ: -300, inO: 0.3, outO: 0.25 };

        const els = [
          ...Array.from(document.querySelectorAll<HTMLElement>("main#main > *")),
          ...Array.from(document.querySelectorAll<HTMLElement>("body > footer, footer[data-stage]")),
        ].filter((el, i, all) => all.indexOf(el) === i && el.offsetHeight > 0);
        if (!els.length) return;

        const stages: Stage[] = els.map((el, i) => ({
          el,
          top: 0,
          bottom: 0,
          first: i === 0,
          last: i === els.length - 1,
          active: false,
        }));
        let vh = window.innerHeight;

        const clear = () =>
          stages.forEach((s) => {
            s.el.style.transform = "";
            s.el.style.opacity = "";
            s.el.style.transformOrigin = "";
            s.active = false;
          });

        const measure = () => {
          vh = window.innerHeight;
          const y = window.scrollY;
          stages.forEach((s) => {
            const r = s.el.getBoundingClientRect();
            s.top = r.top + y;
            s.bottom = r.bottom + y;
          });
        };

        const apply = (scroll: number) => {
          for (const s of stages) {
            const top = s.top - scroll;
            const bottom = s.bottom - scroll;
            // Off screen: nothing to draw (keeps the last state, which is the right one on return).
            if (bottom < -40 || top > vh + 40) continue;

            // 1 → fully "away", 0 → at rest.
            const inAmt = s.first ? 0 : 1 - ease(clamp01((vh - top) / (vh * 0.7)));
            const outAmt = s.last ? 0 : ease(clamp01((vh * 0.55 - bottom) / (vh * 0.55)));

            if (inAmt <= 0.001 && outAmt <= 0.001) {
              if (s.active) {
                s.el.style.transform = "";
                s.el.style.opacity = "";
                s.el.style.transformOrigin = "";
                s.active = false;
              }
              continue;
            }
            s.active = true;
            if (inAmt >= outAmt) {
              s.el.style.transformOrigin = "50% 0%";
              s.el.style.transform = `perspective(${cfg.persp}px) translate3d(0, ${(inAmt * cfg.inY).toFixed(1)}px, ${(inAmt * cfg.inZ).toFixed(1)}px) rotateX(${(-inAmt * cfg.inRot).toFixed(2)}deg)`;
              s.el.style.opacity = (1 - inAmt * (1 - cfg.inO)).toFixed(3);
            } else {
              s.el.style.transformOrigin = "50% 100%";
              s.el.style.transform = `perspective(${cfg.persp}px) translate3d(0, 0, ${(outAmt * cfg.outZ).toFixed(1)}px) rotateX(${(outAmt * cfg.outRot).toFixed(2)}deg)`;
              s.el.style.opacity = (1 - outAmt * (1 - cfg.outO)).toFixed(3);
            }
          }
        };

        // Measure on a clean page, then draw.
        const onRefreshInit = () => clear();
        const onRefresh = () => {
          measure();
          apply(window.scrollY);
        };
        ScrollTrigger.addEventListener("refreshInit", onRefreshInit);
        ScrollTrigger.addEventListener("refresh", onRefresh);

        const st = ScrollTrigger.create({
          start: 0,
          end: "max",
          onUpdate: (self) => apply(self.scroll()),
        });

        // Every section has made its triggers by now: put them in page order and measure once.
        ScrollTrigger.sort();
        ScrollTrigger.refresh();
        measure();
        apply(window.scrollY);

        return () => {
          st.kill();
          ScrollTrigger.removeEventListener("refreshInit", onRefreshInit);
          ScrollTrigger.removeEventListener("refresh", onRefresh);
          clear();
        };
      },
    );
    return () => mm.revert();
  }, []);

  return null;
}
