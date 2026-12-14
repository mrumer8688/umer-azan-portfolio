import * as THREE from "three";

/** Shared scroll motion state, written by the particle stage every frame. */
export const motion = { speed: 0, time: 0 };

/**
 * Liquid image material: at rest it shows the image exactly; while the page is scrolling it
 * ripples like liquid with a slight colour split, strongest at full scroll speed.
 * `fade` (optional) fades the bottom of the image out, like the portrait's CSS mask:
 * fully visible above uv.y = fade.y, gone below uv.y = fade.x.
 */
export function liquidMaterial(map: THREE.Texture, fade?: [number, number]) {
  const uniforms = {
    map: { value: map },
    uWave: { value: 0 },
    uTime: { value: 0 },
    uFade: { value: new THREE.Vector2(fade ? fade[0] : -1, fade ? fade[1] : -0.5) },
    uOpacity: { value: 1 },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: `
      uniform sampler2D map; uniform float uWave; uniform float uTime; uniform vec2 uFade; uniform float uOpacity;
      varying vec2 vUv;
      void main(){
        float w = uWave;
        vec2 uv = vUv;
        uv.x += (sin(uv.y * 12.0 + uTime * 3.0) * 0.012 + sin(uv.y * 31.0 - uTime * 5.0) * 0.004) * w;
        uv.y += sin(uv.x * 9.0 + uTime * 2.0) * 0.008 * w;
        float s = 0.005 * w;
        vec4 c = texture2D(map, uv);
        c.r = texture2D(map, uv + vec2(s, 0.0)).r;
        c.b = texture2D(map, uv - vec2(s, 0.0)).b;
        c.a *= smoothstep(uFade.x, uFade.y, vUv.y) * uOpacity;
        gl_FragColor = c;
        #include <colorspace_fragment>
      }`,
  });
  return { mat, uniforms };
}
