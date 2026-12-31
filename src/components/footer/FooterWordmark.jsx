"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { createChromeWord } from "./chromeWord";

gsap.registerPlugin(ScrollTrigger);

const WORD = "portfolio";

/**
 * Closing "portfolio" wordmark. It arrives as before (particles gather, the word stands up as the footer
 * scrolls in). Once there it is polished metal in the site's orange: a hairline rim with moving glints, and a liquid shape under
 * the pointer that empties the letters into outlines (see chromeWord.js). Phones have no pointer, so the
 * shape drifts across by itself and follows a finger. With reduced motion the word is still.
 * Decorative (the word repeats the page's purpose), so it is hidden from assistive tech.
 */
export default function FooterWordmark() {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(
        el.querySelector(".fo-word"),
        // 3D: the word lies flat on the floor and stands up as the footer arrives.
        { yPercent: 30, rotateX: 80, z: -200, opacity: 0.3, transformPerspective: 900, transformOrigin: "50% 100%" },
        { yPercent: 0, rotateX: 0, z: 0, opacity: 1, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom bottom", scrub: 0.6 } },
      );
    });
    return () => mm.revert();
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const word = el.querySelector(".fo-word");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const touch = window.matchMedia("(hover: none)").matches;

    let chrome = null;
    let canvas = null;
    let off = false;
    let live = false;
    let raf = 0;
    let last = 0;
    let time = 0;
    let resizeTimer = 0;
    let mouse = null; // last pointer position in the window
    let r = 0;
    const head = { x: 0, y: 0 };
    const tail = { x: 0, y: 0 };
    const view = { x: 0, y: 0, s: 1 };

    const frame = (now) => {
      raf = 0;
      if (!chrome || !live || document.hidden) return;
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      time += dt;
      const { w, h, size } = chrome.box;
      const full = size * 0.44;
      let goal = null;
      if (mouse) {
        const b = el.getBoundingClientRect();
        const x = mouse.x - b.left;
        const y = mouse.y - b.top;
        const pad = full * 0.7;
        if (x > -pad && x < w + pad && y > -pad && y < h + pad) goal = { x, y };
      }
      const over = !!goal;
      if (!goal && touch) goal = { x: w * (0.5 + 0.46 * Math.sin(time * 0.45)), y: h * (0.45 + 0.16 * Math.sin(time * 0.9)) };
      if (goal) {
        if (r < 1) Object.assign(head, goal), Object.assign(tail, goal); // opens where the pointer enters
        const a = 1 - Math.exp(-dt * 7);
        const b = 1 - Math.exp(-dt * 3.2);
        head.x += (goal.x - head.x) * a;
        head.y += (goal.y - head.y) * a;
        tail.x += (goal.x - tail.x) * b;
        tail.y += (goal.y - tail.y) * b;
      }
      r += ((goal ? full : 0) - r) * (1 - Math.exp(-dt * 5));
      // the whole word leans a little towards the pointer
      const v = 1 - Math.exp(-dt * 4);
      view.s += ((over ? 1.018 : 1) - view.s) * v;
      view.x += ((over ? (goal.x / w - 0.5) * -10 : 0) - view.x) * v;
      chrome.draw({ time, head, tail, r, view });
      raf = requestAnimationFrame(frame);
    };
    const play = () => {
      if (!chrome || !live) return;
      if (still) chrome.draw({ time: 0, head, tail, r: 0, view });
      else if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };

    const setup = async () => {
      await document.fonts.load(`700 100px ${getComputedStyle(word).fontFamily}`, WORD).catch(() => {});
      if (off) return;
      canvas = document.createElement("canvas");
      canvas.className = "fo-chrome";
      chrome = createChromeWord(word, canvas);
      if (!chrome || !chrome.build()) {
        chrome = null;
        return;
      }
      canvas.addEventListener("webglcontextlost", () => {
        // back to the CSS version of the word
        chrome = null;
        word.classList.remove("is-chrome");
      });
      word.append(canvas);
      word.classList.add("is-chrome");
      play();
    };

    // Set up shortly before the footer is reached, and draw only while the word is on screen.
    const near = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        near.disconnect();
        setup();
      },
      { rootMargin: "1200px 0px" },
    );
    near.observe(el);
    const io = new IntersectionObserver(([e]) => {
      live = e.isIntersecting;
      play();
    });
    io.observe(el);

    const ro = new ResizeObserver(() => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        if (chrome && (word.offsetWidth !== chrome.box.w || word.offsetHeight !== chrome.box.h) && chrome.build()) play();
      }, 150);
    });
    ro.observe(word);

    const move = (e) => (mouse = { x: e.clientX, y: e.clientY });
    const leave = () => (mouse = null);
    const up = (e) => e.pointerType !== "mouse" && leave();
    const opts = { passive: true };
    window.addEventListener("pointermove", move, opts);
    window.addEventListener("pointerdown", move, opts);
    window.addEventListener("pointerup", up, opts);
    window.addEventListener("pointercancel", up, opts);
    document.documentElement.addEventListener("pointerleave", leave);
    document.addEventListener("visibilitychange", play);

    return () => {
      off = true;
      cancelAnimationFrame(raf);
      clearTimeout(resizeTimer);
      near.disconnect();
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      document.documentElement.removeEventListener("pointerleave", leave);
      document.removeEventListener("visibilitychange", play);
      word.classList.remove("is-chrome");
      chrome?.dispose();
      canvas?.remove();
    };
  }, []);

  return (
    <div ref={ref} aria-hidden="true" className="fo-mark">
      <p className="fo-word" data-word={WORD}>
        {WORD}
      </p>
    </div>
  );
}
