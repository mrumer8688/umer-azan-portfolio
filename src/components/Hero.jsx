"use client";

import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { projects, site } from "@/data/site";
import { experienceStat } from "@/lib/experience";
import { startNameHover } from "@/lib/nameHover";
import { DUR, HERO_MEDIA, HERO_PIN, STEP, TOTAL, flyPose } from "@/lib/heroFly";
import { fitAt, wordSpots,} from "@/lib/heroFit";

gsap.registerPlugin(ScrollTrigger);

// Editorial hero (reference: "Portfolio: Modern Web Experiences").
const strip = [
  { href: "#projects", label: "Featured Projects" },
  { href: "#services", label: "Services" },
  { href: "#skills", label: "Skills" },
  { href: "#experience", label: "Experience" },
];

// Each letter of the name is its own 3D piece, so scrolling can scatter them in depth.
const letters = (word, offset) =>
  word.split("").map((c, i) => (
    <span key={i} className="hero-ch" data-ch={offset + i}>
      {c}
    </span>
  ));

// The heading is written out letter by letter (see useEffect below), so each letter is its own piece.
function Typed({ word, className }) {
  return (
    <span className={className}>
      {word.split("").map((c, i) => (
        <span key={i} className="hero-tc">
          {c}
        </span>
      ))}
    </span>
  );
}

export default function Hero() {
  // Experience is computed from the real start date, so it stays accurate over time.
  const [exp, setExp] = useState(() => experienceStat(site.experienceStart));
  useEffect(() => setExp(experienceStat(site.experienceStart)), []);

  // Scroll-driven scene (GSAP ScrollTrigger, scrubbed): plays forward on the way down and
  // reverses on the way up. Skipped entirely for reduced motion.
  const ref = useRef(null);
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const q = gsap.utils.selector(root);
    const mm = gsap.matchMedia();
    mm.add(
      { motion: "(prefers-reduced-motion: no-preference)", desktop: "(min-width: 1024px)", tall: HERO_MEDIA },
      (ctx) => {
        const { motion: ok, tall } = ctx.conditions;
        if (!ok) return;
        // The hero holds still (pinned) while the name's letters fly away one by one (see heroFly).
        // Very short screens: no pin, the letters still go one by one as the hero scrolls away.
        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: tall
            ? { trigger: root, start: "top top", end: () => `+=${Math.round(window.innerHeight * HERO_PIN)}`, pin: true, anticipatePin: 1, scrub: 0.6, refreshPriority: 100, invalidateOnRefresh: true }
            : { trigger: root, start: "top top", end: "bottom top", scrub: 0.6 },
        });
        const persp = () => window.innerHeight / 2 / Math.tan((35 / 2) * (Math.PI / 180)); // same as the 3D camera
        // Each letter (front copy and outline copy together) follows the shared fly path.
        q(".hero-ch").forEach((el) => {
          const i = Number(el.dataset.ch ?? 0);
          // The outline copy only marks a letter at home (over the portrait): it lets go quickly as
          // its letter starts to fly, so two copies never drift apart in flight.
          const ghost = !!el.closest(".hero-letters-ghost");
          const st = { t: 0 };
          tl.to(
            st,
            {
              t: 1,
              duration: DUR,
              onUpdate: () => {
                const f = flyPose(i, st.t, window.innerWidth);
                gsap.set(el, {
                  x: f.x,
                  y: f.y,
                  z: f.z,
                  rotationY: (f.ry * 180) / Math.PI,
                  rotationZ: (f.rz * 180) / Math.PI,
                  opacity: ghost ? f.o * Math.max(0, 1 - st.t / 0.18) : f.o,
                  transformPerspective: persp(),
                });
              },
            },
            i * STEP,
          );
        });
        // As the name leaves, the portrait grows and the copy grows into the freed space, never cut
        // and never over the figure (layout maths in lib/heroFit). Scrubbed with the letters.
        let measureFn = null;
        if (tall) {
          const intro = q("[data-s=intro]")[0];
          const h1 = intro?.querySelector("h1");
          const role = intro?.firstElementChild;
          const desc = intro?.querySelector(".hero-desc");
          const ctas = intro?.querySelector(".hero-ctas");
          const stats = intro?.querySelector(".hero-stats");
          const portrait = q("[data-s=portrait]")[0];
          const stripEl = q(".hero-strip")[0];
          const words = q(".hero-w");
          if (intro && h1 && role && desc && ctas && stats && portrait && words.length === 4) {
            let geo = null;
            let last = -1;
            const moved = [h1, desc, ctas, stats, portrait, ...words];
            const measure = () => {
              const prev = moved.map((el) => el.style.transform);
              moved.forEach((el) => (el.style.transform = "none"));
              const top = root.getBoundingClientRect().top;
              const box = (el) => {
                const r = el.getBoundingClientRect();
                return { l: r.left, t: r.top - top, r: r.right, b: r.bottom - top };
              };
              const textW = (el) => {
                const r = document.createRange();
                r.selectNodeContents(el);
                return r.getBoundingClientRect().width;
              };
              const H = box(h1);
              const wr = words.map((w) => w.getBoundingClientRect());
              const ct = ctas.getBoundingClientRect();
              geo = {
                vw: window.innerWidth,
                vh: window.innerHeight,
                wide: window.innerWidth >= 1024,
                nav: 80,
                words: wr.map((r) => ({ x: r.left - H.l, y: r.top - top - H.t, w: r.width })),
                sp: wr[2].left - wr[1].right,
                lh: wr[1].top - wr[0].top,
                H,
                D: box(desc),
                dw: textW(desc),
                C: box(ctas),
                cw: Array.from(ctas.children).reduce((m, c) => Math.max(m, c.getBoundingClientRect().right), 0) - ct.left,
                P: box(portrait),
              };
              moved.forEach((el, k) => (el.style.transform = prev[k]));
              last = -1;
            };
            // words glide (time-based) whenever the heading changes between 2 and 3 lines
            const wpos = words.map(() => ({ x: 0, y: 0, o: 1 }));
            let lineKey = "";
            const paintWords = () => words.forEach((w, i) => gsap.set(w, { x: wpos[i].x, y: wpos[i].y, opacity: wpos[i].o }));
            const apply = (s) => {
              if (!geo || Math.abs(s - last) < 0.0005) return;
              last = s;
              root.dispatchEvent(new CustomEvent("hero:scene", { detail: s }));
              const g = geo;
              const f = fitAt(g, s);
              const fade = Math.max(0, 1 - s * 3);
              role.style.opacity = String(fade);
              if (stripEl) stripEl.style.opacity = String(fade);
              h1.classList.toggle("is-fitting", s > 0.001);
              // portrait: from its resting box to the fitted one
              gsap.set(portrait, {
                x: f.photo.l - g.P.l,
                y: f.photo.t - g.P.t,
                scale: (f.photo.r - f.photo.l) / (g.P.r - g.P.l),
                transformOrigin: "0% 0%",
              });
              gsap.set(h1, { x: f.hx - g.H.l, y: f.hy - g.H.t, scale: f.sc, transformOrigin: "0% 0%" });
              const spots = wordSpots(g, f.lines);
              const key = String(f.lines.length);
              const target = spots.map((p, i) => ({ x: p.x - g.words[i].x, y: p.y - g.words[i].y }));
              if (lineKey !== "" && key !== lineKey) {
                // a line change: words glide to their new places; the two that pass others dip
                gsap.to(wpos, {
                  x: (i) => target[i].x,
                  y: (i) => target[i].y,
                  duration: 0.6,
                  ease: "power2.inOut",
                  overwrite: true,
                  onUpdate: paintWords,
                });
                [1, 2].forEach((i) =>
                  gsap.fromTo(wpos[i], { o: 1 }, { o: 0.25, duration: 0.3, yoyo: true, repeat: 1, ease: "sine.inOut", onUpdate: paintWords }),
                );
              } else if (!gsap.isTweening(wpos)) {
                target.forEach((t, i) => Object.assign(wpos[i], { x: t.x, y: t.y }));
                paintWords();
              }
              lineKey = key;
              gsap.set(desc, { y: f.dy - g.D.t, scale: f.sd, transformOrigin: "0% 0%" });
              gsap.set(ctas, { y: f.cy - g.C.t, scale: f.sb, transformOrigin: "0% 0%" });
              gsap.set(stats, { y: f.cy - g.C.t, opacity: g.wide ? fade : Math.max(0, 1 - s * 4) });
            };
            measure();
            const prog = { s: 0 };
            tl.to(prog, { s: 1, duration: 7 * STEP + DUR, ease: "none", onUpdate: () => apply(prog.s) }, 0);
            const onRefresh = () => {
              measure();
              apply(prog.s);
            };
            ScrollTrigger.addEventListener("refreshInit", measure);
            ScrollTrigger.addEventListener("refresh", onRefresh);
            measureFn = () => {
              ScrollTrigger.removeEventListener("refreshInit", measure);
              ScrollTrigger.removeEventListener("refresh", onRefresh);
              gsap.killTweensOf(wpos);
              gsap.set(moved, { clearProps: "transform,opacity" });
              role.style.opacity = "";
              if (stripEl) stripEl.style.opacity = "";
              h1.classList.remove("is-fitting");
            };
          }
        }

        tl.to(q("[data-s=key]"), { yPercent: 18, opacity: 0.4, duration: TOTAL }, 0)
          // the PORTFOLIO side label stays exactly as it is, always visible
          .to({}, { duration: 0.01 }, TOTAL - 0.01);

        // Counters count up as they come into view, and back down when scrolled back.
        q("[data-count]").forEach((el) => {
          // Already on screen at load: keep the real number instead of starting from 0.
          if (el.getBoundingClientRect().top < window.innerHeight) return;
          const target = Number(el.dataset.count);
          const suffix = el.dataset.suffix ?? "";
          const pad = Number(el.dataset.pad ?? 0);
          const n = { v: 0 };
          gsap.fromTo(
            n,
            { v: 0 },
            {
              v: target,
              ease: "none",
              onUpdate: () => (el.textContent = `${String(Math.round(n.v)).padStart(pad, "0")}${suffix}`),
              scrollTrigger: { trigger: el, start: "top bottom", end: "top 70%", scrub: 0.4 },
            },
          );
        });
        // the fly path is set from callbacks, outside what matchMedia reverts: clear it ourselves
        return () => {
          gsap.set(q(".hero-ch"), { clearProps: "transform,opacity" });
          measureFn?.();
        };
      },
    );
    return () => mm.revert();
  }, []);

  // Typewriter on the heading: on load the letters are written out one by one behind an orange
  // caret; once the name's letters have all flown away (end of the hero scene) the grown heading is
  // written again and the caret keeps blinking; back at the top it is shown whole, as at the start.
  useEffect(() => {
    const root = ref.current;
    const h1 = root?.querySelector(".hero-title");
    if (!root || !h1) return;
    const letters = Array.from(h1.querySelectorAll(".hero-tc"));
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    h1.classList.add("typed");
    if (still || !letters.length) return;
    let tl = null;
    const caret = (el) => {
      letters.forEach((l) => l.classList.remove("is-caret"));
      el?.classList.add("is-caret");
    };
    const type = (keepCaret, delay = 0) => {
      tl?.kill();
      gsap.set(letters, { opacity: 0, y: "0.12em" });
      tl = gsap.timeline({ delay, onComplete: () => caret(keepCaret ? letters[letters.length - 1] : null) });
      letters.forEach((l, i) => {
        tl .to(l, { opacity: 1, y: 0, duration: 0.28, ease: "power2.out", onStart: () => caret(l) }, i * 0.07);
      });
    };
    const showAll = () => {
      tl?.kill();
      tl = null;
      gsap.set(letters, { opacity: 1, y: 0 });
      caret(null);
    };
    type(false, 0.25);
    // replay at the end of the hero scene (the scene raises this event)
    let atEnd = false;
    const onScene = (e) => {
      const s = (e).detail;
      if (s >= 0.995 && !atEnd) {
        atEnd = true;
        type(true);
      } else if (s < 0.9 && atEnd) {
        atEnd = false;
        showAll();
      }
    };
    root.addEventListener("hero:scene", onScene);
    return () => {
      root.removeEventListener("hero:scene", onScene);
      tl?.kill();
      gsap.set(letters, { clearProps: "opacity,transform" });
      caret(null);
    };
  }, []);

  // Hover on the name (mouse only): the letter under the pointer lifts, flips once and turns
  // orange; its neighbours rise a little. Drives the HTML letters and the WebGL letters alike.
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    return startNameHover(root);
  }, []);

  const d = (s) => ({ "--enter-delay": `${s}s` });

  return (
    <section
      ref={ref}
      id="home"
      aria-labelledby="hero-title"
      // Entrances start partly visible, so the main content paints (and counts for LCP) immediately.
      style={{ "--enter-o": "0.35" }}
      className="hero-ed relative isolate overflow-hidden pt-[80px]"
    >
      {/* Warm cinematic key light behind the portrait */}
      <div aria-hidden className="absolute inset-0 -z-20">
        <div data-s="key" className="hero-key absolute inset-0 will-change-transform" />
      </div>

      <div className="hero-grid relative mx-auto max-w-7xl px-5 sm:px-8">
        {/* Visual: giant name letters behind the portrait */}
        <div className="hero-visual">
          <div aria-hidden className="hero-letters enter-fade" style={d(0.05)}>
            <span data-s="big-a" className="hero-word hero-word-a">{letters("UMER", 0)}</span>
            <span data-s="big-b" className="hero-word hero-word-b">{letters("AZAN", 4)}</span>
          </div>
          <div data-s="portrait" className="hero-portrait">
            <div className="enter-up absolute inset-0" style={{ "--enter-y": "40px", ...d(0.15), animationDuration: "1s" }}>
              <Image
                src="/images/umer-portrait.webp"
                alt="Portrait of Umer Azan, Front-End Developer"
                fill
                priority
                sizes="(min-width: 1024px) 60vw, 120vw"
                className="object-contain object-bottom"
              />
            </div>
          </div>
          <div aria-hidden className="hero-letters hero-letters-ghost enter-fade" style={d(0.05)}>
            <span data-s="big-a" className="hero-word hero-word-a">{letters("UMER", 0)}</span>
            <span data-s="big-b" className="hero-word hero-word-b">{letters("AZAN", 4)}</span>
          </div>
        </div>

        {/* Text column */}
        <div data-s="intro" className="hero-copy relative z-20">
          <div className="enter-up" style={d(0)}>
            <p className="sr-only">{site.name}</p>
            <p className="hero-role">
              Front-End Developer
              <br />
              &amp; UI Implementer
            </p>
          </div>

          <h1 id="hero-title" className="hero-title" aria-label="Building Modern Web Experiences">
            <span className="hero-line" aria-hidden><span className="block"><Typed className="hero-w" word="Building" /></span></span>
            <span className="hero-line" aria-hidden><span className="block"><Typed className="hero-w" word="Modern" /> <Typed className="hero-w text-orange" word="Web" /></span></span>
            <span className="hero-line text-orange" aria-hidden><span className="block"><Typed className="hero-w" word="Experiences" /></span></span>
          </h1>

          <p className="enter-up hero-desc" style={d(0.3)}>
            I design and build fast, responsive and user-focused web applications.
          </p>

          <div className="enter-up hero-ctas mt-9" style={d(0.36)}>
            <a href="#projects" className="btn btn-primary hero-btn">
              View Projects <ArrowUpRight className="h-4 w-4" aria-hidden />
            </a>
            <a href="#about" className="btn btn-ghost hero-btn">
              About Me <ArrowUpRight className="h-4 w-4" aria-hidden />
            </a>
          </div>

          {/* Real stats only: project count from the data, experience from the start date */}
          <dl className="hero-stats enter-fade" style={d(0.5)}>
            <div>
              <dt className="sr-only">Featured projects</dt>
              <dd data-count={projects.length} data-pad={2}>{String(projects.length).padStart(2, "0")}</dd>
              <dd aria-hidden>Featured Projects</dd>
            </div>
            <div>
              <dt className="sr-only" suppressHydrationWarning>{exp.label}</dt>
              <dd
                suppressHydrationWarning
                data-count={parseInt(exp.value, 10)}
                data-suffix={exp.value.replace(/^\d+/, "")}
              >
                {exp.value}
              </dd>
              <dd aria-hidden suppressHydrationWarning>{exp.label}</dd>
            </div>
          </dl>
        </div>

        {/* Vertical label on the right edge */}
        <div data-s="side" aria-hidden className="hero-side enter-fade" style={d(0.4)}>
          <span className="hero-side-rule" />
          <span className="hero-side-text">Portfolio</span>
        </div>
      </div>

      {/* Bottom: bordered section strip */}
      <div className="relative z-20 mx-auto max-w-7xl px-5 pb-10 sm:px-8">
        <nav aria-label="Highlights" className="hero-strip enter-up" style={d(0.45)}>
          {strip.map((s) => (
            <a key={s.href} href={s.href}>
              {s.label}
            </a>
          ))}
        </nav>
      </div>
    </section>
  );
}
