"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";

/**
 * Decorative two-row strip of the same skill names listed above it (hidden from assistive tech,
 * because the skill list above is the accessible version).
 * - It runs on its own: the top row drifts left, the bottom row drifts right, looping without a seam.
 * - Hovering it (or pressing on it) pauses it; moving the pointer away starts it again.
 * - Pressing and dragging moves both rows left or right by hand; letting go hands back to auto play.
 * With reduced motion it does not run on its own, but it can still be dragged.
 */
export default function SkillsStrip({ names }: { names: string[] }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const rows = Array.from(root.querySelectorAll<HTMLElement>("[data-row]"));
    const dir = rows.map((r) => (r.dataset.row === "a" ? -1 : 1));
    const pos = rows.map(() => 0);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const SPEED = 45; // px per second
    let hovering = false;
    let dragging = false;
    let lastX = 0;
    let visible = false;

    // Each row holds two copies, so half its width is one seamless loop.
    const wrap = (v: number, el: HTMLElement) => {
      const half = el.scrollWidth / 2 || 1;
      return gsap.utils.wrap(-half, 0, v);
    };
    // Start the bottom row half a loop in, so both rows are full from the first frame.
    rows.forEach((el, i) => {
      if (dir[i] > 0) pos[i] = -el.scrollWidth / 4;
      gsap.set(el, { x: pos[i] });
    });
    const render = () => rows.forEach((el, i) => gsap.set(el, { x: (pos[i] = wrap(pos[i], el)) }));

    const tick = (_t: number, dt: number) => {
      if (!visible || hovering || dragging || reduce.matches) return;
      const step = (SPEED * dt) / 1000;
      pos.forEach((_, i) => (pos[i] += dir[i] * step));
      render();
    };
    gsap.ticker.add(tick);

    // Only animate while the strip is on screen.
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(root);

    const onEnter = (e: PointerEvent) => {
      if (e.pointerType === "mouse") hovering = true;
    };
    const onLeave = (e: PointerEvent) => {
      if (e.pointerType === "mouse") hovering = false;
    };
    const onDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      root.setPointerCapture(e.pointerId);
      root.classList.add("is-dragging");
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      lastX = e.clientX;
      pos.forEach((_, i) => (pos[i] += dx));
      render();
    };
    const onUp = (e: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      root.classList.remove("is-dragging");
      if (root.hasPointerCapture(e.pointerId)) root.releasePointerCapture(e.pointerId);
      // A finger has no hover: auto play resumes as soon as it lifts.
      if (e.pointerType !== "mouse") hovering = false;
    };

    root.addEventListener("pointerenter", onEnter);
    root.addEventListener("pointerleave", onLeave);
    root.addEventListener("pointerdown", onDown);
    root.addEventListener("pointermove", onMove);
    root.addEventListener("pointerup", onUp);
    root.addEventListener("pointercancel", onUp);
    window.addEventListener("resize", render);
    return () => {
      gsap.ticker.remove(tick);
      io.disconnect();
      root.removeEventListener("pointerenter", onEnter);
      root.removeEventListener("pointerleave", onLeave);
      root.removeEventListener("pointerdown", onDown);
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerup", onUp);
      root.removeEventListener("pointercancel", onUp);
      window.removeEventListener("resize", render);
    };
  }, []);

  // Two copies per row: the row loops seamlessly while it moves.
  const row = [...names, ...names];
  const Item = ({ n, i, outline }: { n: string; i: number; outline: boolean }) => (
    <span className="inline-flex items-center gap-[0.5em] pr-[0.5em]" key={n + i}>
      <span className={outline ? "skill-outline" : "skill-faint"} data-t={n} />
      <span className="text-[0.45em] text-brand/70">✦</span>
    </span>
  );

  return (
    <div ref={ref} aria-hidden className="skl-strip mt-14 select-none overflow-hidden sm:mt-16">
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
