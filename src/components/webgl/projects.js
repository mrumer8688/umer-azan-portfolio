import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { buildLaptop, buildPhone, deviceMaterials } from "./devices";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { liquidMaterial, motion } from "./motion";

gsap.registerPlugin(ScrollTrigger);

/**
 * Projects in 3D (WebGL Phase D). Each project's visual becomes a real 3D object, drawn where the
 * HTML visual sits (1 world unit = 1 CSS pixel), so the vertical showcase layout stays the same:
 * - Apex Velocity: a laptop showing the real home page screenshot, and a phone showing the real
 *   mobile view of the same page (captured from a local build of the public repo).
 * - FinTrack and Rankify: their own typographic panels (no invented screens) as thick 3D slabs.
 * Scroll drives everything: the laptop lid opens as it rises into view and the device turns to face
 * you, square in the middle of the screen; then it turns away as it leaves. Reverses on the way up.
 */

const loader = new THREE.TextureLoader();
const tex = async (url) => {
  const t = await loader.loadAsync(url);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
};

/** The FinTrack / Rankify panel, painted to a canvas from the page's own colours and fonts. */
function panelTexture(stage) {
  const W = 1280;
  const H = Math.round((W * 11) / 16);
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d");
  const cs = getComputedStyle(stage);
  const orange = stage.classList.contains("is-orange");
  g.fillStyle = cs.backgroundColor || (orange ? "#F36B18" : "#E8D7C3");
  g.fillRect(0, 0, W, H);
  const ink = "rgba(11,8,7,";
  if (orange) {
    // concentric rings, top right
    for (let r = 110; r < W; r += 110) {
      const a = Math.max(0, 0.18 * (1 - r / (W * 0.55)));
      if (a <= 0) break;
      g.strokeStyle = `${ink}${a})`;
      g.lineWidth = 4;
      g.beginPath();
      g.arc(W * 0.82, H * 0.3, r, 0, Math.PI * 2);
      g.stroke();
    }
  } else {
    // rising steps, bottom right (last one orange)
    const steps = [0.22, 0.34, 0.46, 0.58, 0.72];
    steps.forEach((h, i) => {
      g.fillStyle = i === steps.length - 1 ? "#F36B18" : `${ink}${0.1 + i * 0.03})`;
      const x = W * (0.64 + i * 0.075) - (W * 0.055) / 2 + W * 0.0275 * 0;
      g.fillRect(x - W * 0.0275 + W * 0.0275, H * (1 - h), W * 0.055, H * h);
    });
  }
  const word = stage.querySelector(".ps-word");
  const tag = stage.querySelector(".ps-tagline");
  g.fillStyle = "#0B0807";
  if (tag) {
    g.font = `700 ${Math.round(W * 0.018)}px ${getComputedStyle(tag).fontFamily}`;
    g.letterSpacing = `${Math.round(W * 0.0036)}px`;
    g.textBaseline = "top";
    g.fillText((tag.textContent ?? "").toUpperCase(), W * 0.07, H * 0.08);
  }
  if (word) {
    const size = Math.round(W * 0.09);
    g.letterSpacing = "0px";
    g.font = `400 ${size}px ${getComputedStyle(word).fontFamily}`;
    g.textBaseline = "alphabetic";
    const words = (word.textContent ?? "").toUpperCase().split(/\s+/);
    const lines = [];
    let line = "";
    for (const w of words) {
      const next = line ? `${line} ${w}` : w;
      if (g.measureText(next).width > W * 0.52 && line) {
        lines.push(line);
        line = w;
      } else line = next;
    }
    if (line) lines.push(line);
    const lh = size * 0.95;
    lines.forEach((l, i) => g.fillText(l, W * 0.07, H * 0.93 - (lines.length - 1 - i) * lh));
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return { t, color: g.fillStyle };
}

export async function startProjects(addLayer) {
  const visuals = Array.from(document.querySelectorAll("#projects .ps-visual"));
  if (!visuals.length) return () => {};

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, window.innerWidth / window.innerHeight, 1, 20000);
  scene.add(new THREE.AmbientLight(0xffffff, 0.35));
  // warm white key from upper left, brand-orange rim from the right/back, cool soft fill
  const key = new THREE.DirectionalLight(0xfff0e0, 2.2);
  key.position.set(-0.6, 1, 0.8);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xf36b18, 2.4);
  rim.position.set(1, 0.3, -0.5);
  scene.add(rim);
  const fill = new THREE.DirectionalLight(0xdfe6ff, 0.5);
  fill.position.set(0.5, -0.2, 1);
  scene.add(fill);

  const mats = deviceMaterials();
  const disposables = [...mats.all];
  const sheens = [];
  let envReady = false;

  const liquids = [];
  const liquid = (t) => {
    const { mat, uniforms } = liquidMaterial(t);
    mat.transparent = false;
    liquids.push(uniforms);
    disposables.push(mat);
    return mat;
  };
  const items = [];
  for (const el of visuals) {
    const stage = el.querySelector(".ps-stage");
    if (!stage) continue;
    const dir = el.closest(".is-flip") ? -1 : 1;
    const group = new THREE.Group();
    scene.add(group);
    const imgs = Array.from(stage.querySelectorAll("img")).map((i) => i.currentSrc || i.src);
    if (imgs.length) {
      // ---- laptop + phone (unit sizes; scaled to the visual's width each frame) ----
      const mobile = el.dataset.glMobile;
      const [screenTex, phoneTex] = await Promise.all([tex(imgs[0]), mobile ? tex(mobile) : Promise.resolve(null)]);
      disposables.push(screenTex);
      const lap = buildLaptop(liquid(screenTex), mats);
      lap.laptop.position.set(-0.04, -0.2, -0.16);
      lap.laptop.scale.setScalar(0.93);
      group.add(lap.laptop);
      disposables.push({ dispose: lap.dispose });
      sheens.push(lap.sheen);
      const lid = lap.lid;
      let phone;
      if (phoneTex) {
        disposables.push(phoneTex);
        const pw = 0.17;
        const ph = pw * (1688 / 780);
        const ph3 = buildPhone(liquid(phoneTex), mats, pw, ph);
        phone = ph3.phone;
        phone.position.set(0.38, -0.08, 0.16);
        group.add(phone);
        disposables.push({ dispose: ph3.dispose });
        sheens.push(ph3.sheen);
      }
      items.push({ el, group, dir, kind: "laptop", lid, phone, top: 0, w: 0, h: 0, left: 0 });
    } else {
      // ---- slab with the project's own panel ----
      const { t, color } = panelTexture(stage);
      disposables.push(t);
      const ar = 11 / 16;
      const slabGeo = new RoundedBoxGeometry(1, ar, 0.05, 3, 0.025);
      const sideMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(color).multiplyScalar(0.55), roughness: 0.6 });
      const slab = new THREE.Mesh(slabGeo, sideMat);
      const face = new THREE.Mesh(new THREE.PlaneGeometry(0.985, ar * 0.98), liquid(t));
      face.position.z = 0.0255;
      group.add(slab, face);
      disposables.push(slabGeo, sideMat, face.geometry, face.material);
      items.push({ el, group, dir, kind: "slab", top: 0, w: 0, h: 0, left: 0 });
    }
  }

  // Take over from the CSS turn on these visuals, then measure their resting boxes.
  // (not in the projects track: its timeline also drives the preview's --reveal and must live on)
  for (const it of items) {
    if (document.documentElement.classList.contains("ps-h")) break;
    gsap.getTweensOf(it.el).forEach((tw) => {
      const parent = tw.parent;
      parent?.scrollTrigger?.kill();
      tw.scrollTrigger?.kill();
      tw.kill();
    });
    gsap.set(it.el, { clearProps: "transform,opacity" });
  }
  const trackEl = document.querySelector("#projects .ps-track");
  const measure = () => {
    const y = window.scrollY;
    for (const it of items) {
      const r = it.el.getBoundingClientRect();
      it.top = r.top + y;
      it.left = r.left;
      it.w = r.width;
      it.h = r.height;
    }
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
  };
  measure();
  ScrollTrigger.addEventListener("refresh", measure);
  document.documentElement.classList.add("webgl-projects");

  const ease = gsap.parseEase("power2.out");
  const layer = (renderer) => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const sy = window.scrollY;
    let any = false;
    // Projects track (pinned row sliding right to left): boxes move sideways, so read them live
    // (3 small boxes, only while the section is near), and turn by horizontal position.
    const horiz = document.documentElement.classList.contains("ps-h");
    const near = !horiz || (trackEl ? (() => { const r = trackEl.getBoundingClientRect(); return r.top < vh + 200 && r.bottom > -200; })() : false);
    for (const it of items) {
      let top = it.top - sy;
      let th = 0;
      if (horiz) {
        if (!near) {
          it.group.visible = false;
          continue;
        }
        const r = it.el.getBoundingClientRect();
        top = r.top;
        it.left = r.left;
        it.w = r.width;
        it.h = r.height;
        // -1 (entering, from the right) .. 0 (centred) .. 1 (leaving, to the left)
        th = THREE.MathUtils.clamp((vw / 2 - (r.left + r.width / 2)) / vw, -1, 1);
      }
      const on = top < vh + 200 && top + it.h > -200 && it.left < vw + 200 && it.left + it.w > -200;
      it.group.visible = on;
      if (!on) continue;
      any = true;
      // -1 (entering, below) .. 0 (centre) .. 1 (leaving, above)
      const t = horiz ? th : THREE.MathUtils.clamp((vh / 2 - (top + it.h / 2)) / vh, -1, 1);
      const s = it.w;
      it.group.scale.setScalar(s);
      it.group.position.set(it.left + it.w / 2 - vw / 2, vh / 2 - (top + it.h / 2), t < 0 ? t * 260 : -t * 200);
      // projects track: the preview appears only after the project's details (CSS --reveal 0..1)
      let rv = 1;
      if (horiz) {
        const raw = it.el.style.getPropertyValue("--reveal");
        rv = raw === "" ? 1 : Math.max(0, Math.min(1, parseFloat(raw)));
        if (rv < 0.01) {
          it.group.visible = false;
          continue;
        }
        it.group.scale.multiplyScalar(0.8 + 0.2 * rv);
        it.group.position.z -= (1 - rv) * 280;
      }
      if (it.kind === "laptop") {
        const turnIn = -t; // >0 while entering
        it.group.rotation.set(0.22 + t * 0.25, (turnIn > 0 ? turnIn * 0.9 : turnIn * 0.5) * it.dir + (1 - rv) * 0.9 * it.dir, 0);
        // lid opens as it rises into view: closed (lying on the base) -> open
        const open = ease(THREE.MathUtils.clamp((0.75 - turnIn) / 0.65, 0, 1));
        it.lid.rotation.x = THREE.MathUtils.lerp(Math.PI / 2, -0.12, open);
        if (it.phone) {
          it.phone.rotation.set(0.05, -0.35 * it.dir + t * 1.1, -0.04);
          it.phone.position.y = -0.08 + t * 0.08;
        }
        // glass reflections slide as the devices turn
        for (const sh of sheens) sh.uShift.value = t * 0.6 + it.group.rotation.y * 0.4;
      } else {
        it.group.rotation.set(t * 0.35, (t < 0 ? -t * 0.85 : -t * 0.45) * it.dir + (1 - rv) * 0.9 * it.dir, t * 0.05 * it.dir);
      }
    }
    if (!any) return;
    if (!envReady) {
      // studio reflections for the aluminium and glass (built once, on first use)
      const pm = new THREE.PMREMGenerator(renderer);
      const envTex = pm.fromScene(new RoomEnvironment(), 0.04).texture;
      scene.environment = envTex;
      scene.environmentIntensity = 0.55;
      pm.dispose();
      disposables.push(envTex);
      envReady = true;
    }
    const wave = Math.min(1, motion.speed * 2.2);
    for (const u of liquids) {
      u.uWave.value = wave;
      u.uTime.value = motion.time;
    }
    camera.position.set(0, 0, vh / 2 / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
    camera.lookAt(0, 0, 0);
    renderer.clearDepth();
    renderer.render(scene, camera);
  };
  const remove = addLayer(layer);

  return () => {
    remove();
    ScrollTrigger.removeEventListener("refresh", measure);
    document.documentElement.classList.remove("webgl-projects");
    disposables.forEach((d) => d.dispose());
  };
}
