import * as THREE from "three";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import glyphs from "./anton-glyphs.json";
import { liquidMaterial, motion } from "./motion";
import { nameHover } from "@/lib/nameHover";
import { HERO_MEDIA, HERO_PIN, TOTAL, flyPose, flyT } from "@/lib/heroFly";

gsap.registerPlugin(ScrollTrigger);

/**
 * Hero 3D scene (Phase B): UMER AZAN as real extruded Anton letters, lit by a warm key light.
 * At rest each 3D letter sits exactly where its HTML letter is (1 world unit = 1 CSS pixel), so the
 * layout, the portrait in front and the outline copy over the portrait all line up. Scrolling
 * through the (pinned) hero sends the letters away one at a time on the shared fly path
 * (lib/heroFly.ts, which the HTML letters follow too) while the light swings. Scrolling up
 * brings them back.
 * The HTML letters stay in the page for layout and are only hidden while this scene is running.
 */

export function startHero(addLayer, dprCap) {
  const root = document.getElementById("home");
  const visual = root?.querySelector(".hero-visual");
  const els = root ? Array.from(root.querySelectorAll(".hero-letters:not(.hero-letters-ghost) .hero-ch")) : [];
  if (!root || !visual || els.length !== 8) return () => {};
  void dprCap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, window.innerWidth / window.innerHeight, 1, 20000);
  const camDist = () => window.innerHeight / 2 / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));

  // Lights: soft fill, warm orange key from the right (swings with scroll), cool rim from the left.
  scene.add(new THREE.AmbientLight(0xffffff, 1.7));
  const key = new THREE.PointLight(0xf36b18, 1.6, 0, 0);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xfff4e6, 0.9);
  rim.position.set(-0.6, 0.5, 1);
  scene.add(rim);

  const front = new THREE.MeshStandardMaterial({ color: 0xe8d7c3, roughness: 0.55, metalness: 0.05 });
  const side = new THREE.MeshStandardMaterial({ color: 0x6b2f0c, roughness: 0.7, metalness: 0.1 });
  const loader = new SVGLoader();
  const { upm, cap, asc, desc } = glyphs;
  const geoms = {};
  const geomFor = (ch) => {
    if (geoms[ch]) return geoms[ch];
    const g = glyphs.glyphs[ch];
    const shapes = loader.parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${g.d}"/></svg>`).paths.flatMap((p) => SVGLoader.createShapes(p));
    const geo = new THREE.ExtrudeGeometry(shapes, { depth: 220, bevelEnabled: true, bevelThickness: 18, bevelSize: 10, bevelSegments: 2, curveSegments: 6 });
    // Origin at the middle of the letter's cap box, front face at z = 0.
    geo.translate(-g.adv / 2, -cap / 2, -220);
    geoms[ch] = geo;
    return geo;
  };

  const faces = [];
  const sides = [];
  const CREAM = new THREE.Color(0xe8d7c3);
  const ORANGE = new THREE.Color(0xf36b18);
  const letters = els.map((el, i) => {
    // each letter has its own face material so hover can tint it on its own
    const face = front.clone();
    faces.push(face);
    // and its own side material, so each letter can fade out on its own as it flies away
    const sd = side.clone();
    sides.push(sd);
    const mesh = new THREE.Mesh(geomFor(el.textContent ?? "A"), [face, sd]);
    scene.add(mesh);
    return { mesh, el, i, bx: 0, by: 0, s: 1 };
  });

  // Base layout: each letter's place relative to the hero visual, measured from the HTML letters.
  let heroEnd = Infinity;
  const measure = () => {
    const v = visual.getBoundingClientRect();
    // Read the resting layout: the scroll scene moves both the letters and their words (UMER
    // drifts right, AZAN slides left). A refresh can happen anywhere on the page (the hero is
    // then scrolled away with its words still moved), so clear those moves while measuring;
    // otherwise the 3D letters would sit off their outline copy back at the top.
    const moved = new Set();
    for (const L of letters) {
      moved.add(L.el);
      const w = L.el.closest(".hero-word");
      if (w) moved.add(w);
    }
    const prev = new Map();
    moved.forEach((el) => {
      prev.set(el, el.style.transform);
      el.style.transform = "none";
    });
    const rects = letters.map((L) => L.el.getBoundingClientRect());
    moved.forEach((el) => (el.style.transform = prev.get(el) ?? ""));
    for (const L of letters) {
      const el = L.el;
      const r = rects[L.i];
      const F = parseFloat(getComputedStyle(el).fontSize);
      const s = F / upm;
      const content = (asc - desc) * s;
      const baseline = r.top + (r.height - content) / 2 + asc * s;
      L.s = s;
      L.bx = r.left - v.left + r.width / 2;
      L.by = baseline - cap * s * 0.5 - v.top;
    }
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
  };

  // Hero progress, tied to the same scroll range as the hero's own scene.
  let p = 0;
  const pinned = window.matchMedia(HERO_MEDIA).matches;
  const st = ScrollTrigger.create({
    // The hero is the first block of the page, so its range is simply measured from the top
    // (a trigger on the pinned element itself would be offset by its own pin spacing).
    start: 0,
    end: () => (pinned ? window.innerHeight * HERO_PIN : root.offsetHeight),
    onUpdate: (self) => (p = self.progress),
    onRefresh: (self) => {
      p = self.progress;
      // after the pin (or the hero's own height) the hero scrolls fully away
      heroEnd = self.end + root.offsetHeight;
      measure();
    },
  });
  measure();
  let shown = p;

  // The portrait keeps a still camera (it must stay on its HTML box while the camera flies).
  const pScene = new THREE.Scene();
  const pCam = new THREE.PerspectiveCamera(35, 1, 1, 20000);

  // Portrait as a liquid image in front of the letters (same box and fade as the HTML portrait).
  const portraitEl = root.querySelector(".hero-portrait");
  const portraitImg = portraitEl?.querySelector("img");
  let liquidAmt = 0;
  let lastQ = "";
  let portrait = null;
  if (portraitEl && portraitImg) {
    new THREE.TextureLoader().loadAsync(portraitImg.currentSrc || portraitImg.src).then((t) => {
      t.colorSpace = THREE.SRGBColorSpace;
      const wide = window.innerWidth >= 1024;
      const { mat, uniforms } = liquidMaterial(t, wide ? [0.1, 0.42] : [0.0, 0.28]);
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
      mat.depthTest = false;
      pScene.add(mesh);
      portrait = { mesh, u: uniforms, mat };
    });
  }

  // Hand over from the HTML letters to the 3D ones.
  document.documentElement.classList.add("webgl-hero");
  // (the words, not the layer: the layer's CSS entrance animation owns its opacity)
  let fadeIn = 0;

  const layer = (renderer) => {
    shown += (p - shown) * 0.12;
    // hero has gone: nothing to draw (checked without a layout read)
    if (window.scrollY > heroEnd) return;
    if (fadeIn < 1) fadeIn = Math.min(1, fadeIn + 0.04);
    const v = visual.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const d = camDist();
    camera.position.set(0, 0, d);
    camera.lookAt(0, 0, -10000);
    // warm key sits behind-right (orange edges and sides), swings across as you scroll
    key.position.set(vw * (0.55 - shown * 1.1), vh * 0.25, -200 + shown * 900);
    key.intensity = 1.6 + shown * 2.4;
    const u = shown * TOTAL;
    let any = false;
    for (const L of letters) {
      const f = flyPose(L.i, flyT(L.i, u), vw);
      L.mesh.visible = f.o > 0.005;
      if (L.mesh.visible) any = true;
      L.mesh.position.set(v.left + L.bx - vw / 2 + f.x, vh / 2 - (v.top + L.by) - f.y, f.z);
      L.mesh.rotation.set(0, f.ry, -f.rz);
      L.mesh.scale.setScalar(L.s);
      const fc = faces[L.i];
      const sd = sides[L.i];
      const op = f.o * fadeIn;
      if (Math.abs(fc.opacity - op) > 0.002) {
        fc.opacity = op;
        sd.opacity = op;
        const tr = op < 1;
        if (fc.transparent !== tr) {
          fc.transparent = sd.transparent = tr;
          fc.needsUpdate = sd.needsUpdate = true;
        }
      }
      // mouse hover: lift toward the viewer, flip once, warm to orange
      const hv = nameHover[L.i];
      if (hv.h > 0.001 || hv.flip > 0) {
        L.mesh.position.y += hv.h * cap * L.s * 0.08;
        L.mesh.position.z += hv.h * 80;
        L.mesh.rotation.y += hv.flip * Math.PI * 2;
        L.mesh.scale.multiplyScalar(1 + hv.h * 0.06);
      }
      if (hv.h > 0.001 || !fc.color.equals(CREAM)) {
        fc.color.copy(CREAM).lerp(ORANGE, hv.h);
        fc.emissive.copy(ORANGE).multiplyScalar(hv.h * 0.25);
      }
    }
    if (portrait && portraitEl) {
      const r = portraitEl.getBoundingClientRect();
      // the image is drawn object-contain / bottom inside a square box
      portrait.mesh.position.set(r.left + r.width / 2 - vw / 2, vh / 2 - (r.top + r.height / 2), 0);
      portrait.mesh.scale.set(r.width, r.height, 1);
      portrait.u.uWave.value = Math.min(1, motion.speed * 2.2);
      portrait.u.uTime.value = motion.time;
      // The sharp HTML portrait shows at rest; the liquid copy takes over only while scrolling
      // (crossfaded, same box), so the costly full-size shader runs only when it is visible.
      liquidAmt = Math.min(1, motion.speed * 6);
      const q = (Math.round(liquidAmt * 20) / 20).toFixed(2);
      if (q !== lastQ && portraitImg) {
        lastQ = q;
        portraitImg.style.opacity = String(1 - Number(q));
      }
      // follows the HTML portrait's own fade (it dims behind the copy on phones)
      portrait.u.uOpacity.value = liquidAmt * (parseFloat(portraitEl.style.opacity || "1") || 0);
    }
    if (any) renderer.render(scene, camera);
    if (portrait && liquidAmt > 0.01) {
      pCam.aspect = vw / vh;
      pCam.position.set(0, 0, d);
      pCam.updateProjectionMatrix();
      pCam.lookAt(0, 0, 0);
      renderer.render(pScene, pCam);
    }
  };
  const remove = addLayer(layer);

  return () => {
    remove();
    st.kill();
    document.documentElement.classList.remove("webgl-hero");
    if (portraitImg) portraitImg.style.opacity = "";
    if (portrait) {
      portrait.mesh.geometry.dispose();
      portrait.mat.dispose();
      portrait.u.map.value.dispose();
    }
    Object.values(geoms).forEach((g) => g.dispose());
    front.dispose();
    faces.forEach((f) => f.dispose());
    side.dispose();
    sides.forEach((m) => m.dispose());
  };
}
