"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { GALLERY_MEDIA } from "@/lib/scene";

gsap.registerPlugin(ScrollTrigger);

/** Scroll units: walk in, stand in front of a project, walk on to the next one. */
const WALK_IN = 0.8;
const HOLD = 0.8;
const WALK = 1.1;
/** Scroll per unit, in viewport heights. */
const PER = 0.78;
const arriveAt = (i) => WALK_IN + i * (HOLD + WALK);
const restAt = (i) => arriveAt(i) + HOLD / 2;
const total = (n) => arriveAt(n - 1) + HOLD;

/**
 * The room, in its own units. The camera stands `view` away from a wall when it looks at a project,
 * the same as the CSS perspective, so a project it stands in front of is drawn at exactly its own size.
 */
const ROOM = {
  wide: { w: 1440, half: 800, view: 1000, first: 1750, gap: 1900, back: 100 },
  tall: { w: 610, half: 360, view: 700, first: 1150, gap: 1080, back: 60 },
};

/**
 * Short floor and ceiling pieces: Chrome skips a piece that reaches right under the camera, and one long
 * ceiling hides part of the wall on some screen sizes.
 */
const floorPieces = (n) => (n + 2) * 6;

const smooth = (x) => x * x * (3 - 2 * x);
const mix = (a, b, x) => a + (b - a) * x;

/** Camera stops: [scroll unit, distance walked, turn in degrees, sideways step]. */
function cameraPath(count, r) {
  const keys = [[0, r.back, 0, 0]];
  for (let i = 0; i < count; i++) {
    const side = i % 2 ? 1 : -1;
    const z = r.first + i * r.gap;
    keys.push([arriveAt(i), z, side * 90, -side * (r.view - r.half)]);
    keys.push([arriveAt(i) + HOLD, z, side * 90, -side * (r.view - r.half)]);
    if (i < count - 1) keys.push([arriveAt(i) + HOLD + WALK / 2, z + r.gap * 0.5, 0, 0]);
  }
  return keys;
}

/**
 * Projects as a walk through a gallery: each one hangs on a wall of a long 3D room, left and right in
 * turn. The section holds still (pinned) while scroll walks the camera from one project to the next.
 * Scrubbed and reversible. Reduced motion, very short screens, or not enough room for readable text:
 * the same projects as a plain list.
 */
export default function ProjectGallery({ children, count }) {
  const wrap = useRef(null);
  const trigger = useRef(null);
  const [step, setStep] = useState(0);
  const [on, setOn] = useState(false);

  const go = (i, immediate = false) => {
    const st = trigger.current;
    if (!st) return;
    const y = st.start + (st.end - st.start) * (restAt(i) / total(count));
    const lenis = window.__lenis;
    if (lenis) lenis.scrollTo(y, { duration: 1.6, immediate });
    else window.scrollTo({ top: y, behavior: immediate ? "auto" : "smooth" });
  };

  useEffect(() => {
    const root = wrap.current;
    if (!root) return;
    const mm = gsap.matchMedia();
    mm.add({ on: GALLERY_MEDIA, tall: "(max-aspect-ratio: 1/1)" }, (ctx) => {
      if (!ctx.conditions.on) return;
      const tall = ctx.conditions.tall;
      const r = tall ? ROOM.tall : ROOM.wide;
      const world = root.querySelector(".pg-world");
      const view = root.querySelector(".pg-view");
      const items = gsap.utils.toArray(".pg-item", root);
      const length = r.first + (count - 1) * r.gap + r.view * 1.3;
      const set = (name, v) => root.style.setProperty(name, `${(v * scale).toFixed(2)}px`);
      const keys = cameraPath(count, r);
      const pieces = gsap.utils.toArray(".pg-item, .pg-mirror", root);
      const cam = { u: 0 };
      let scale = 1;

      const render = () => {
        let k = 1;
        while (k < keys.length - 1 && cam.u > keys[k][0]) k++;
        const a = keys[k - 1];
        const b = keys[k];
        const e = smooth(gsap.utils.clamp(0, 1, (cam.u - a[0]) / (b[0] - a[0])));
        const z = mix(a[1], b[1], e);
        world.style.transform = `translateZ(${(r.view * scale).toFixed(2)}px) rotateY(${mix(a[2], b[2], e).toFixed(3)}deg) translate3d(${(-mix(a[3], b[3], e) * scale).toFixed(2)}px,0,${(z * scale).toFixed(2)}px)`;
      };

      // Fit the room to the screen: the tallest project (with its text) always fits whole.
      // The room and the text are sized for the screen (not scaled as a picture), so text stays sharp.
      const fit = () => {
        root.style.setProperty("--k", 1);
        const block = Math.max(...items.map((it) => it.firstElementChild.offsetHeight));
        const tallest = block - 220; // without its padding (--py, twice)
        const k = Math.min(view.clientWidth / r.w, view.clientHeight / (tallest + (tall ? 140 : 185)));
        scale = +k.toFixed(4);
        root.style.setProperty("--k", scale);
        // Walls taller than every block: one that pokes through the floor or ceiling gets torn when drawn.
        // Also taller than the view, so the floor line never shows while standing in front of a project.
        set("--room-h", Math.max(block + 12, 740, (view.clientHeight / scale) * 1.07));
        set("--half", r.half);
        set("--view", r.view);
        set("--len", length);
        // Each project is its own stretch of wall, two gaps long, so nothing lies on top of anything else.
        set("--seg", 2 * r.gap + 2);
        set("--slab", length / floorPieces(count));
        const lastLeft = count - 1 - ((count - 1) % 2);
        const lastRight = count - 2 + (count % 2 ? 0 : 1);
        set("--first", r.first);
        set("--left-end", r.first + (lastLeft + 1) * r.gap);
        set("--right-end", r.first + (count > 1 ? lastRight + 1 : 0) * r.gap);
        pieces.forEach((it) => it.style.setProperty("--z", `${(-(r.first + it.dataset.i * r.gap) * scale).toFixed(2)}px`));
        return k;
      };

      // Put each project on whole screen pixels when the camera stands in front of it: half a pixel off
      // and the browser smears every letter and picture.
      const snap = () => {
        const u = cam.u;
        // ScrollTrigger pins at a whole scroll position, so the section rests a fraction of a pixel off.
        const docTop = (root.closest(".pin-spacer") ?? root).getBoundingClientRect().top + window.scrollY;
        const pinned = Math.round(docTop) - docTop;
        items.forEach((it, i) => {
          it.style.setProperty("--nx", "0px");
          it.style.setProperty("--ny", "0px");
          cam.u = restAt(i);
          render();
          const box = it.querySelector(".pg-pic").getBoundingClientRect();
          const top = root.getBoundingClientRect().top; // the pinned section itself may sit between pixels now
          it.style.setProperty("--nx", `${(Math.round(box.left) - box.left).toFixed(3)}px`);
          it.style.setProperty("--ny", `${(Math.round(box.top - top) - (box.top - top) + pinned).toFixed(3)}px`);
        });
        cam.u = u;
        render();
      };

      root.classList.add("is-3d", tall ? "is-tall" : "is-wide");
      const leave = () => {
        root.classList.remove("is-3d", "is-tall", "is-wide");
        ["--k", "--half", "--view", "--len", "--room-h", "--seg", "--slab", "--first", "--left-end", "--right-end"].forEach((v) => root.style.removeProperty(v));
        world.style.transform = "";
        pieces.forEach((it) => ["--z", "--nx", "--ny"].forEach((v) => it.style.removeProperty(v)));
      };
      if (fit() < (tall ? 0.5 : 0.66)) {
        leave();
        return;
      }
      snap();
      setOn(true);

      const tw = gsap.to(cam, {
        u: total(count),
        ease: "none",
        onUpdate: render,
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: () => `+=${Math.round(total(count) * PER * window.innerHeight)}`,
          pin: true,
          scrub: 0.8,
          anticipatePin: 1,
          refreshPriority: 10, // after the pins above it (hero, scenes, card rows)
          onRefresh: () => { fit(); snap(); },
          onUpdate: (self) => {
            const u = self.progress * total(count);
            setStep(gsap.utils.clamp(0, count - 1, Math.round((u - restAt(0)) / (HOLD + WALK))));
          },
        },
      });
      trigger.current = tw.scrollTrigger;
      ScrollTrigger.sort();
      document.fonts?.ready.then(() => { if (trigger.current) { fit(); snap(); } });

      // Keyboard: focusing a link of another project walks to that project.
      const onFocus = (e) => {
        const i = items.findIndex((c) => c.contains(e.target));
        if (i >= 0 && e.target.matches(":focus-visible")) go(i, true);
      };
      root.addEventListener("focusin", onFocus);

      return () => {
        root.removeEventListener("focusin", onFocus);
        trigger.current = null;
        leave();
        setOn(false);
      };
    });
    return () => mm.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count]);

  return (
    <div ref={wrap} className="pg">
      <div className="pg-view">
        <div className="pg-world">
          <span aria-hidden className="pg-plane pg-end" />
          {/* bare wall before the first right-hand project and after the last one on each side */}
          <span aria-hidden className="pg-plane pg-wall is-right is-start" />
          <span aria-hidden className="pg-plane pg-wall is-left is-rest" />
          <span aria-hidden className="pg-plane pg-wall is-right is-rest" />
          {children}
          {["pg-floor", "pg-ceiling"].map((name) =>
            Array.from({ length: floorPieces(count) }, (_, i) => (
              <span key={name + i} aria-hidden className={`pg-plane ${name}`} style={{ "--n": i }} />
            )),
          )}
        </div>
      </div>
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
