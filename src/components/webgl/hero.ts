import * as THREE from "three";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import glyphs from "./anton-glyphs.json";
import type { Layer } from "./particles";
import { liquidMaterial, motion } from "./motion";

gsap.registerPlugin(ScrollTrigger);

/**
 * Hero 3D scene (Phase B): UMER AZAN as real extruded Anton letters, lit by a warm key light.
 * At rest each 3D letter sits exactly where its HTML letter is (1 world unit = 1 CSS pixel), so the
 * layout, the portrait in front and the outline copy over the portrait all line up. Scrolling
 * through the (pinned) hero scatters the letters in depth, spins them, swings the light, and flies
 * the camera forward through them toward About. Scrolling up rebuilds the name.
 * The HTML letters stay in the page for layout and are only hidden while this scene is running.
 */
type Letter = { mesh: THREE.Mesh; el: HTMLElement; i: number; bx: number; by: number; s: number };

const SCATTER_Z = [520, -260, 640, -180, -420, 380, -340, 700];
const SCATTER_X = [-160, 60, 120, -40, -120, 40, 90, 200];
const SCATTER_Y = [-120, 90, -160, 50, 130, -70, 110, -150];
const SPIN = [0.9, -0.6, 1.2, -0.8, 0.7, -1.1, 0.6, -1.3];

export function startHero(addLayer: (l: Layer) => () => void, dprCap: number) {
  const root = document.getElementById("home");
  const visual = root?.querySelector<HTMLElement>(".hero-visual");
  const els = root ? Array.from(root.querySelectorAll<HTMLElement>(".hero-letters:not(.hero-letters-ghost) .hero-ch")) : [];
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
  const { upm, cap, asc, desc } = glyphs as { upm: number; cap: number; asc: number; desc: number };
  const geoms: Record<string, THREE.ExtrudeGeometry> = {};
  const geomFor = (ch: string) => {
    if (geoms[ch]) return geoms[ch];
    const g = (glyphs.glyphs as Record<string, { d: string; adv: number }>)[ch];
    const shapes = loader.parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${g.d}"/></svg>`).paths.flatMap((p) => SVGLoader.createShapes(p));
    const geo = new THREE.ExtrudeGeometry(shapes, { depth: 220, bevelEnabled: true, bevelThickness: 18, bevelSize: 10, bevelSegments: 2, curveSegments: 6 });
    // Origin at the middle of the letter's cap box, front face at z = 0.
    geo.translate(-g.adv / 2, -cap / 2, -220);
    geoms[ch] = geo;
    return geo;
  };

  const letters: Letter[] = els.map((el, i) => {
    const mesh = new THREE.Mesh(geomFor(el.textContent ?? "A"), [front, side]);
    scene.add(mesh);
    return { mesh, el, i, bx: 0, by: 0, s: 1 };
  });

  // Base layout: each letter's place relative to the hero visual, measured from the HTML letters.
  let heroEnd = Infinity;
  const measure = () => {
    const v = visual.getBoundingClientRect();
    for (const L of letters) {
      // read the untransformed box (the HTML letters are moved by the CSS scene while scrolling)
      const el = L.el;
      const prev = el.style.transform;
      el.style.transform = "none";
      const r = el.getBoundingClientRect();
      el.style.transform = prev;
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
  const pinned = window.innerWidth >= 1024 && window.innerHeight >= 700;
  const st = ScrollTrigger.create({
    // The hero is the first block of the page, so its range is simply measured from the top
    // (a trigger on the pinned element itself would be offset by its own pin spacing).
    start: 0,
    end: () => (pinned ? window.innerHeight * 0.85 : root.offsetHeight),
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
  const portraitEl = root.querySelector<HTMLElement>(".hero-portrait");
  const portraitImg = portraitEl?.querySelector("img");
  let liquidAmt = 0;
  let lastQ = "";
  let portrait: { mesh: THREE.Mesh; u: ReturnType<typeof liquidMaterial>["uniforms"]; mat: THREE.ShaderMaterial } | null = null;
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
  const ghost = root.querySelectorAll<HTMLElement>(".hero-letters-ghost .hero-word");
  let fadeIn = 0;

  const layer: Layer = (renderer) => {
    shown += (p - shown) * 0.12;
    // the outline copy over the portrait matches the letters only at rest: fade it as they scatter
    const go = String(Math.max(0, 1 - shown / 0.25).toFixed(3));
    ghost.forEach((g) => (g.style.opacity = go));
    // hero has gone: nothing to draw (checked without a layout read)
    if (window.scrollY > heroEnd) return;
    if (fadeIn < 1) {
      fadeIn = Math.min(1, fadeIn + 0.04);
      front.opacity = side.opacity = fadeIn;
      front.transparent = side.transparent = fadeIn < 1;
      front.needsUpdate = side.needsUpdate = true;
    }
    const v = visual.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const d = camDist();
    const e = gsap.parseEase("power3.in")(shown);
    // camera flies forward through the letters as the hero ends
    camera.position.set(0, 0, d - e * (d + 900));
    camera.lookAt(0, 0, -10000);
    // warm key sits behind-right (orange edges and sides), swings across as you scroll
    key.position.set(vw * (0.55 - shown * 1.1), vh * 0.25, -200 + shown * 900);
    key.intensity = 1.6 + shown * 2.4;
    const m = vw < 768 ? 0.5 : 1;
    const k = gsap.parseEase("sine.inOut")(shown);
    for (const L of letters) {
      L.mesh.position.set(
        v.left + L.bx - vw / 2 + SCATTER_X[L.i] * k * m,
        vh / 2 - (v.top + L.by) - SCATTER_Y[L.i] * k * m,
        SCATTER_Z[L.i] * k * m,
      );
      L.mesh.rotation.set(SPIN[L.i] * k * 0.6, SPIN[L.i] * k, SPIN[L.i] * k * 0.25);
      L.mesh.scale.setScalar(L.s);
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
      portrait.u.uOpacity.value = liquidAmt;
    }
    if (shown < 0.995) renderer.render(scene, camera);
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
    ghost.forEach((g) => (g.style.opacity = ""));
    document.documentElement.classList.remove("webgl-hero");
    if (portraitImg) portraitImg.style.opacity = "";
    if (portrait) {
      portrait.mesh.geometry.dispose();
      portrait.mat.dispose();
      portrait.u.map.value.dispose();
    }
    Object.values(geoms).forEach((g) => g.dispose());
    front.dispose();
    side.dispose();
  };
}
