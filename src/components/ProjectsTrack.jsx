"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { HTRACK_MEDIA } from "@/lib/scene";

gsap.registerPlugin(ScrollTrigger);

/** Scroll per project, in viewport heights: slide in, details, preview, then a hold. */
const PER = 1.6;

/**
 * Projects, right to left, one at a time. The row holds still (pinned) and scrolling plays,
 * for each project in turn: it slides in from the right, its details appear first (number, name,
 * summary, links), then its preview (the UI) turns in, and it holds there for a while so the whole
 * project can be read. The next scroll slides it away to the left and brings in the next one.
 * Everything is scrubbed (smooth, reversible). Each project is fitted to the screen so nothing
 * is cut off. Reduced motion or short screens: the plain vertical list.
 */
export default function ProjectsTrack({ children, count }) {
  const wrap = useRef(null);
  const [step, setStep] = useState(0);
  const [on, setOn] = useState(false);

  useEffect(() => {
    const root = wrap.current;
    if (!root) return;
    const list = root.querySelector(".ps-list");
    if (!list) return;
    const mm = gsap.matchMedia();
    mm.add(HTRACK_MEDIA, () => {
      root.classList.add("is-h");
      document.documentElement.classList.add("ps-h");
      setOn(true);
      const panels = gsap.utils.toArray(".ps-item", list);
      const small = window.innerWidth < 768;
      const m = small ? 0.6 : 1;
      const W = () => panels[0]?.offsetWidth ?? root.clientWidth;

      // Fit: shrink a project's preview until the whole project fits on the screen.
      const fit = () => {
        const cs = getComputedStyle(root);
        const avail = root.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
        panels.forEach((p) => {
          const v = p.querySelector(".ps-visual");
          if (!v) return;
          v.style.maxWidth = "";
          for (let k = 0; k < 3; k++) {
            const over = p.scrollHeight - avail;
            if (over <= 2) break;
            const w = v.getBoundingClientRect().width;
            v.style.maxWidth = `${Math.max(160, w - over * 1.7)}px`;
          }
        });
      };
      fit();
      ScrollTrigger.addEventListener("refreshInit", fit);

      const tl = gsap.timeline({
        defaults: { ease: "power2.out" },
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: () => `+=${count * PER * window.innerHeight}`,
          pin: true,
          scrub: 1.2,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          refreshPriority: 10, // after the pins above it (hero, scenes, card rows)
          onUpdate: (self) => setStep(Math.min(count - 1, Math.floor(self.progress * count * 0.999))),
        },
      });

      panels.forEach((panel, i) => {
        const at = i * 3; // 3 timeline units per project
        const name = panel.querySelector(".ps-name");
        const visual = panel.querySelector(".ps-visual");
        const shot = panel.querySelector(".ps-visual > a");
        const info = panel.querySelector(".ps-info");
        const meta = panel.querySelector(".ps-meta");
        const dir = panel.classList.contains("is-flip") ? -1 : 1;
        // 1) slide in from the right (the first one is already partly in as the row pins)
        if (i === 0) tl.fromTo(list, { x: () => W() * 0.45 }, { x: 0, duration: 0.9, ease: "power1.inOut" }, at);
        else {
          tl.fromTo(list, { x: () => -W() * (i - 1) }, { x: () => -W() * i, duration: 1, ease: "power2.inOut" }, at);
          // the leaving project's preview turns away as it goes
          const prev = panels[i - 1].querySelector(".ps-visual > a");
          if (prev) tl.to(prev, { rotateY: 18 * m * (panels[i - 1].classList.contains("is-flip") ? -1 : 1), z: -160 * m, opacity: 0.5, duration: 0.8, ease: "power1.in" }, at);
        }
        // 2) details first
        const d0 = at + (i === 0 ? 0.25 : 0.55);
        if (meta) tl.fromTo(meta, { x: 50 * m, opacity: 0 }, { x: 0, opacity: 1, duration: 0.5 }, d0);
        if (name)
          tl.fromTo(
            name,
            { rotateX: -92, y: 30 * m, z: -120 * m, opacity: 0, transformPerspective: small ? 800 : 1200, transformOrigin: "50% 100%" },
            { rotateX: 0, y: 0, z: 0, opacity: 1, duration: 0.7 },
            d0 + 0.1,
          );
        if (info) tl.fromTo(info, { x: 70 * m, opacity: 0 }, { x: 0, opacity: 1, duration: 0.7 }, d0 + 0.35);
        // 3) then the preview (UI) turns in
        if (shot)
          tl.fromTo(
            shot,
            { rotateY: -30 * dir * m, rotateX: 8 * m, z: -240 * m, opacity: 0, transformPerspective: small ? 800 : 1300, transformOrigin: "50% 50%" },
            { rotateY: 0, rotateX: 0, z: 0, opacity: 1, duration: 0.9 },
            d0 + 0.8,
          );
        // the WebGL preview (laptop, slabs) follows the same reveal through a CSS variable
        if (visual) tl.fromTo(visual, { "--reveal": 0 }, { "--reveal": 1, duration: 0.9 }, d0 + 0.8);
        // 4) hold: the rest of this project's 3 units is still time
      });
      tl.to({}, { duration: 0.6 }); // a final hold on the last project before the page moves on

      return () => {
        ScrollTrigger.removeEventListener("refreshInit", fit);
        panels.forEach((p) => p.querySelector(".ps-visual")?.style.removeProperty("max-width"));
        root.classList.remove("is-h");
        document.documentElement.classList.remove("ps-h");
        setOn(false);
      };
    });
    return () => mm.revert();
  }, [count]);

  const go = (i) => {
    const st = ScrollTrigger.getAll().find((t) => t.pin === wrap.current);
    if (!st) return;
    // land on the start of that project's hold (details and preview fully shown)
    const units = count * 3 + 0.6;
    const y = st.start + (st.end - st.start) * ((i * 3 + 2.4) / units);
    const lenis = (window).__lenis;
    if (lenis) lenis.scrollTo(y, { duration: 1.4 });
    else window.scrollTo({ top: y, behavior: "smooth" });
  };

  return (
    <div ref={wrap} data-htrack="" className="ps-track">
      {children}
      {on && (
        <div className="ps-progress" aria-hidden>
          <span className="ps-progress-num">
            <b>{String(step + 1).padStart(2, "0")}</b> / {String(count).padStart(2, "0")}
          </span>
          <span className="ps-progress-bar">
            {Array.from({ length: count }, (_, i) => (
              <button key={i} type="button" tabIndex={-1} onClick={() => go(i)} className={i === step ? "is-on" : ""} />
            ))}
          </span>
          <span className="ps-progress-hint">Scroll</span>
        </div>
      )}
    </div>
  );
}
