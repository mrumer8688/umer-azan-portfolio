import * as THREE from "three";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);
import { motion } from "./motion";

/**
 * Site-wide WebGL layer (Phase A): a field of warm light particles behind the page.
 * Everything is driven by scroll:
 * - the camera travels forward through the field as the page scrolls (reverses on the way up);
 * - the cloud morphs between three formations (drifting cloud, ring, wave) section by section;
 * - its colour moves between orange and cream with the sections;
 * - scroll speed stretches the field and brightens it briefly.
 * Particles sit mostly toward the edges, so text in the middle stays clear.
 */
export type ParticleOpts = { count: number; dpr: number };
/** Extra scenes drawn into the same canvas after the particles (one WebGL context for the site). */
export type Layer = (renderer: THREE.WebGLRenderer, time: number) => void;

const ORANGE = new THREE.Color("#F36B18");
const CREAM = new THREE.Color("#E8D7C3");
const STONE = new THREE.Color("#A69A8D");

const vert = /* glsl */ `
  uniform float uTime;
  uniform float uMorph;     // 0..3, cycles cloud -> ring -> wave -> cloud
  uniform float uSpeed;     // smoothed scroll speed, 0..1
  uniform float uPx;        // device pixel ratio
  uniform float uBurst;     // 0..1 near a section boundary: the field opens outward
  attribute vec3 aRing;
  attribute vec3 aWave;
  attribute float aSeed;
  varying float vAlpha;
  varying float vSeed;
  void main() {
    float m = mod(uMorph, 3.0);
    float t0 = clamp(1.0 - abs(m - 0.0), 0.0, 1.0) + clamp(m - 2.0, 0.0, 1.0);
    float t1 = clamp(1.0 - abs(m - 1.0), 0.0, 1.0);
    float t2 = clamp(1.0 - abs(m - 2.0), 0.0, 1.0);
    vec3 p = position * t0 + aRing * t1 + aWave * t2;
    p /= max(t0 + t1 + t2, 0.0001);
    // slow drift so the field is never frozen
    p.x += sin(uTime * 0.25 + aSeed * 6.2831) * 0.35;
    p.y += cos(uTime * 0.2 + aSeed * 12.566) * 0.35;
    // crossing into a new section: the field bursts outward from the centre, then regathers
    p.xy *= 1.0 + uBurst * (0.35 + aSeed * 0.5);
    // scroll speed stretches depth
    p.z *= 1.0 + uSpeed * 0.6;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    float size = mix(1.2, 4.2, pow(fract(aSeed * 13.7), 2.0)) * (1.0 + uSpeed * 0.8);
    gl_PointSize = size * uPx * (85.0 / -mv.z);
    float fade = smoothstep(-70.0, -25.0, mv.z) * (1.0 - smoothstep(-6.0, -1.5, mv.z));
    vAlpha = fade * (0.6 + uSpeed * 0.4 + uBurst * 0.5);
    vSeed = aSeed;
  }
`;
const frag = /* glsl */ `
  uniform vec3 uColA;
  uniform vec3 uColB;
  varying float vAlpha;
  varying float vSeed;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c);
    float a = smoothstep(0.5, 0.0, d);
    a *= a;
    vec3 col = mix(uColA, uColB, step(0.72, fract(vSeed * 7.31)));
    gl_FragColor = vec4(col, a * vAlpha);
  }
`;

export function startParticles(host: HTMLElement, opts: ParticleOpts) {
  const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, powerPreference: "low-power" });
  renderer.setPixelRatio(opts.dpr);
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setClearColor(0x000000, 0);
  renderer.autoClear = false;
  const layers = new Set<Layer>();
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 200);
  const DEPTH = 120; // how far the camera travels over the whole page

  const n = opts.count;
  const cloud = new Float32Array(n * 3);
  const ring = new Float32Array(n * 3);
  const wave = new Float32Array(n * 3);
  const seed = new Float32Array(n);
  const rnd = (a: number, b: number) => a + Math.random() * (b - a);
  for (let i = 0; i < n; i++) {
    const z = -rnd(0, DEPTH + 60);
    // cloud: pushed toward the sides (keeps the reading column calm)
    const side = Math.random() < 0.5 ? -1 : 1;
    cloud[i * 3] = side * Math.pow(Math.random(), 0.6) * 22 + side * 3;
    cloud[i * 3 + 1] = rnd(-14, 14);
    cloud[i * 3 + 2] = z;
    // ring: a tunnel around the camera path
    const a = Math.random() * Math.PI * 2;
    const r = rnd(9, 16);
    ring[i * 3] = Math.cos(a) * r * 1.5;
    ring[i * 3 + 1] = Math.sin(a) * r;
    ring[i * 3 + 2] = z;
    // wave: a rolling floor and ceiling
    const x = rnd(-34, 34);
    const top = Math.random() < 0.5 ? 1 : -1;
    wave[i * 3] = x;
    wave[i * 3 + 1] = top * (9 + Math.sin(x * 0.18 + z * 0.12) * 2.5 + rnd(-0.8, 0.8));
    wave[i * 3 + 2] = z;
    seed[i] = Math.random();
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(cloud, 3));
  geo.setAttribute("aRing", new THREE.BufferAttribute(ring, 3));
  geo.setAttribute("aWave", new THREE.BufferAttribute(wave, 3));
  geo.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));

  const uniforms = {
    uTime: { value: 0 },
    uMorph: { value: 0 },
    uSpeed: { value: 0 },
    uBurst: { value: 0 },
    uPx: { value: opts.dpr },
    uColA: { value: ORANGE.clone() },
    uColB: { value: CREAM.clone() },
  };
  const mat = new THREE.ShaderMaterial({
    vertexShader: vert,
    fragmentShader: frag,
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  scene.add(points);

  // Section horizon: as the boundary between two sections passes the middle of the screen, a
  // crisp hairline of light draws outward from the centre along the boundary, with a soft
  // anamorphic glow and two bright glints riding its tips, then dims. Restrained, like a
  // product-film title cut. Reverses on the way up.
  const seamUniforms = { uY: { value: -1 }, uAmt: { value: 0 }, uTime: { value: 0 }, uAspect: { value: 1 }, uR: { value: 0 } };
  const seamMat = new THREE.ShaderMaterial({
    uniforms: seamUniforms,
    transparent: true,
    depthWrite: false,
    depthTest: false,
    blending: THREE.AdditiveBlending,
    vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",
    fragmentShader: `
      uniform float uY; uniform float uAmt; uniform float uTime; uniform float uAspect; uniform float uR;
      varying vec2 vUv;
      void main(){
        float x = abs(vUv.x - 0.5) * uAspect;   // distance from the centre, in screen heights
        float y = vUv.y - uY;
        float w = uR;                            // half length of the line
        // line body: full inside the drawn length, soft taper at the tips
        float body = 1.0 - smoothstep(w * 0.75, w + 0.002, x);
        float line = exp(-pow(y * 900.0, 2.0)) * body;
        // anamorphic glow: wide horizontally, very thin vertically
        float glow = exp(-pow(y * 70.0, 2.0)) * body * 0.22 + exp(-pow(y * 22.0, 2.0)) * body * 0.05;
        // glints at the tips
        vec2 tip = vec2(x - w, y * 3.0);
        float glint = exp(-dot(tip, tip) * 2600.0) * 1.2 + exp(-pow(tip.x * 18.0, 2.0) - pow(y * 600.0, 2.0)) * 0.35;
        glint *= step(0.01, w);
        vec3 warm = vec3(0.953, 0.42, 0.094);
        vec3 cream = vec3(0.91, 0.843, 0.765);
        vec3 col = warm * glow + mix(warm, cream, 0.75) * line * 0.9 + cream * glint;
        float a = (line * 0.9 + glow + glint);
        gl_FragColor = vec4(col / max(a, 1e-4), a * uAmt);
      }`,
  });
  const seam = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), seamMat);
  seam.frustumCulled = false;
  const seamScene = new THREE.Scene();
  seamScene.add(seam);
  const seamCam = new THREE.Camera();
  let seamTarget = 0;
  let seamRTarget = 0;

  // Section map: each top-level block of the page gets a formation and a colour mood.
  const moods = [ORANGE, CREAM, ORANGE, STONE, ORANGE, CREAM, ORANGE, ORANGE];
  let marks: { start: number; idx: number }[] = [];
  const measure = () => {
    const blocks = Array.from(document.querySelectorAll<HTMLElement>("main#main > *, body > footer"));
    marks = blocks.map((el, idx) => ({ start: el.getBoundingClientRect().top + window.scrollY, idx }));
  };
  measure();
  ScrollTrigger.addEventListener("refresh", measure);

  // Scroll state (smoothed toward targets each frame).
  let progress = 0;
  let targetMorph = 0;
  let speed = 0;
  const colTarget = ORANGE.clone();
  const st = ScrollTrigger.create({
    start: 0,
    end: "max",
    onUpdate: (self) => {
      progress = self.progress;
      speed = Math.min(1, Math.abs(self.getVelocity()) / 3500);
      const y = self.scroll() + window.innerHeight * 0.5;
      let k = 0;
      for (let i = 0; i < marks.length; i++) if (marks[i].start <= y) k = i;
      const cur = marks[k];
      const next = marks[k + 1];
      const f = next ? Math.min(1, Math.max(0, (y - cur.start) / (next.start - cur.start))) : 0;
      // hold each formation, then blend to the next over the last 40% of the section
      targetMorph = k + Math.max(0, (f - 0.6) / 0.4);
      colTarget.copy(moods[k % moods.length]);
      // nearest section boundary to the middle of the screen
      const vh = window.innerHeight;
      let best = Infinity;
      let bestY = 0;
      for (let i = 1; i < marks.length; i++) {
        const sy = marks[i].start - self.scroll();
        const dd = Math.abs(sy - vh / 2);
        if (dd < best) {
          best = dd;
          bestY = sy;
        }
      }
      seamTarget = Math.max(0, 1 - best / (vh * 0.55));
      seamUniforms.uY.value = 1 - bestY / vh;
      // -1 while the boundary is still below the middle, +1 once it has passed above it
      const tt = Math.max(-1, Math.min(1, (vh / 2 - bestY) / (vh * 0.55)));
      seamRTarget = Math.min(1, (tt + 1) / 1.3) ** 0.9 * (window.innerWidth / window.innerHeight) * 0.46;
    },
  });

  let visible = true;
  const onVis = () => (visible = document.visibilityState === "visible");
  document.addEventListener("visibilitychange", onVis);

  const onResize = () => {
    renderer.setSize(window.innerWidth, window.innerHeight);
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
  };
  window.addEventListener("resize", onResize);

  let smoothSpeed = 0;
  const tick = (time: number) => {
    if (!visible) return;
    uniforms.uTime.value = time;
    uniforms.uMorph.value += (targetMorph - uniforms.uMorph.value) * 0.06;
    smoothSpeed += (speed - smoothSpeed) * 0.08;
    speed *= 0.92;
    uniforms.uSpeed.value = smoothSpeed;
    motion.speed = smoothSpeed;
    motion.time = time;
    seamUniforms.uAmt.value += (seamTarget - seamUniforms.uAmt.value) * 0.15;
    seamUniforms.uR.value += (seamRTarget - seamUniforms.uR.value) * 0.18;
    seamUniforms.uTime.value = time;
    seamUniforms.uAspect.value = window.innerWidth / window.innerHeight;
    const burst = Math.pow(seamUniforms.uAmt.value, 2.0) * 0.35;
    uniforms.uBurst.value = burst;
    (uniforms.uColA.value as THREE.Color).lerp(colTarget, 0.04);
    camera.position.z = -progress * DEPTH + 6;
    camera.rotation.z = progress * Math.PI * 0.35;
    camera.position.x = Math.sin(progress * Math.PI * 2) * 2;
    renderer.clear();
    renderer.render(scene, camera);
    if (seamUniforms.uAmt.value > 0.01) renderer.render(seamScene, seamCam);
    layers.forEach((l) => l(renderer, time));
  };
  gsap.ticker.add(tick);
  host.dataset.ready = "1";

  const dispose = () => {
    gsap.ticker.remove(tick);
    st.kill();
    ScrollTrigger.removeEventListener("refresh", measure);
    document.removeEventListener("visibilitychange", onVis);
    window.removeEventListener("resize", onResize);
    geo.dispose();
    mat.dispose();
    seam.geometry.dispose();
    seamMat.dispose();
    renderer.dispose();
    renderer.domElement.remove();
  };
  return {
    renderer,
    dispose,
    addLayer: (l: Layer) => {
      layers.add(l);
      return () => layers.delete(l);
    },
  };
}
