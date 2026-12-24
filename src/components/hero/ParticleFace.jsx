import { useEffect, useRef } from "react";
import { Renderer, Geometry, Program, Mesh } from "ogl";
import { sampleFace } from "./sampleFace";

const faceSrc = "/face.webp";
const FADE_MS = 700;

const vertex = /* glsl */ `
  attribute vec2 aPos;
  attribute float aV;
  attribute vec2 aSeed;
  uniform vec2 uRes, uMouse;
  uniform vec4 uRect;
  uniform float uDpr, uForm, uScatter, uTime;
  varying float vAlpha, vV;

  void main() {
    // per-particle stagger so the face appears and breaks unevenly
    float f = smoothstep(aSeed.y * 0.35, aSeed.y * 0.35 + 0.65, uForm);
    float s = smoothstep(aSeed.x * 0.4, aSeed.x * 0.4 + 0.6, uScatter);

    vec2 drift = vec2(sin(uTime * 0.7 + aSeed.x * 40.0), cos(uTime * 0.6 + aSeed.y * 40.0));
    vec2 face = uRect.xy + aPos * uRect.zw + drift * 0.6;
    vec2 ambient = fract(aSeed * 7.31) * uRes + drift * 14.0;
    vec2 pos = mix(face, ambient, s);

    vec2 away = pos - uMouse;
    float dist = length(away);
    if (dist < 80.0) pos += away / max(dist, 1.0) * (80.0 - dist) * 0.6 * (1.0 - s);

    float keepAmbient = step(fract(aSeed.x * 13.7), 0.035) * 0.45;
    vAlpha = mix(f, keepAmbient, s);
    vV = aV;

    gl_Position = vec4(pos.x / uRes.x * 2.0 - 1.0, 1.0 - pos.y / uRes.y * 2.0, 0.0, 1.0);
    gl_PointSize = (1.5 + aV * 0.7) * uDpr;
  }
`;

const fragment = /* glsl */ `
  precision mediump float;
  varying float vAlpha, vV;

  void main() {
    if (vAlpha < 0.02) discard;
    gl_FragColor = vec4(mix(vec3(0.34, 0.22, 0.86), vec3(0.92, 0.92, 1.0), vV), vAlpha);
  }
`;

// The drifting background: z (0 far, 1 near) sets size, speed and parallax.
const fieldVertex = /* glsl */ `
  attribute vec3 aSeed;
  uniform vec2 uRes, uMouse;
  uniform float uDpr, uTime, uScroll;
  varying float vAlpha, vV;

  void main() {
    float z = aSeed.z * aSeed.z;
    vec2 pos = aSeed.xy * uRes;
    pos.x += uTime * (3.0 + 12.0 * z) + sin(uTime * 0.3 + aSeed.y * 30.0) * 20.0;
    pos.y += cos(uTime * 0.25 + aSeed.x * 30.0) * 20.0 - uScroll * (0.05 + 0.3 * z);
    pos = mod(pos, uRes);

    vec2 away = pos - uMouse;
    float dist = length(away);
    if (dist < 120.0) pos += away / max(dist, 1.0) * (120.0 - dist) * (0.2 + 0.5 * z);

    vAlpha = 0.6 - z * 0.3;
    vV = fract(aSeed.x * 11.3) * 0.7;
    gl_Position = vec4(pos.x / uRes.x * 2.0 - 1.0, 1.0 - pos.y / uRes.y * 2.0, 0.0, 1.0);
    gl_PointSize = (1.2 + z * 6.0) * uDpr;
  }
`;

const fieldFragment = /* glsl */ `
  precision mediump float;
  varying float vAlpha, vV;

  void main() {
    float a = vAlpha * smoothstep(0.5, 0.15, length(gl_PointCoord - 0.5));
    if (a < 0.01) discard;
    gl_FragColor = vec4(mix(vec3(0.45, 0.28, 0.9), vec3(0.6, 0.75, 1.0), vV), a);
  }
`;

/**
 * Fixed background particle layer. Over #face-slot (home) the particles form
 * the portrait; scrolling away, or any other route, scatters them.
 */
const ParticleFace = () => {
  const host = useRef(null);

  useEffect(() => {
    const el = host.current;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const small = window.matchMedia("(max-width: 767px)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, small ? 1.5 : 2);

    const fail = () => document.documentElement.classList.add("no-webgl");

    let renderer;
    try {
      renderer = new Renderer({ alpha: true, dpr });
      if (!renderer.gl) return fail();
    } catch {
      return fail();
    }
    const { gl } = renderer;
    el.appendChild(gl.canvas);

    const uniforms = {
      uRes: { value: [1, 1] },
      uMouse: { value: [-999, -999] },
      uRect: { value: [0, 0, 1, 1] },
      uDpr: { value: dpr },
      uForm: { value: reduced ? 1 : 0 },
      uScatter: { value: 1 },
      uTime: { value: 0 },
    };

    const field = () => {
      const count = small ? 220 : 600;
      const geometry = new Geometry(gl, {
        aSeed: { size: 3, data: Float32Array.from({ length: count * 3 }, Math.random) },
      });
      const program = new Program(gl, {
        vertex: fieldVertex,
        fragment: fieldFragment,
        uniforms: { ...uniforms, uScroll },
        transparent: true,
        depthTest: false,
      });
      return new Mesh(gl, { geometry, program, mode: gl.POINTS });
    };
    const uScroll = { value: 0 };
    const background = field();

    let mesh;
    let image;
    let aspect = 1;
    let frame = 0;
    let dead = false;
    let first = true;
    // the face fades in each time a new slot appears (every home visit)
    let slotSeen = null;
    let fadeStart = 0;

    const render = (now) => {
      frame = 0;
      const w = window.innerWidth;
      const h = window.innerHeight;
      const slot = document.getElementById("face-slot");
      let target = 1;
      if (slot && image) {
        // fit the portrait into the slot, sitting on its bottom edge
        const r = slot.getBoundingClientRect();
        const width = Math.min(r.width, r.height * 0.92 * aspect);
        const height = width / aspect;
        uniforms.uRect.value = [r.left + (r.width - width) / 2, r.bottom - height, width, height];
        target = reduced ? 0 : Math.min(1, Math.max(0, window.scrollY / (h * 0.8)));

        if (slot !== slotSeen) {
          slotSeen = slot;
          fadeStart = now;
          first = true; // start in place rather than flying in from the field
        }
        uniforms.uForm.value = reduced ? 1 : Math.min(1, (now - fadeStart) / FADE_MS);
      } else if (!slot) {
        slotSeen = null;
      }
      const current = uniforms.uScatter.value;
      // snap on first frame and for reduced motion, ease otherwise
      uniforms.uScatter.value = first || reduced ? target : current + (target - current) * 0.09;
      first = false;

      if (renderer.width !== w || renderer.height !== h) renderer.setSize(w, h);
      uniforms.uRes.value = [w, h];
      if (!reduced) {
        uniforms.uTime.value = now / 1000;
        frame = requestAnimationFrame(render);
      }
      uScroll.value = window.scrollY;
      renderer.render({ scene: background });
      if (mesh) renderer.render({ scene: mesh, clear: false });
    };

    const redraw = () => {
      if (!frame) frame = requestAnimationFrame(render);
    };
    const move = (e) => {
      if (e.pointerType === "mouse") uniforms.uMouse.value = [e.clientX, e.clientY];
    };
    const leave = () => {
      uniforms.uMouse.value = [-999, -999];
    };

    const source = new Image();
    source.onerror = fail;
    source.onload = () => {
      if (dead) return;
      image = source;
      const c = document.createElement("canvas");
      c.width = image.width;
      c.height = image.height;
      const g = c.getContext("2d", { willReadFrequently: true });
      g.drawImage(image, 0, 0);
      aspect = image.width / image.height;
      const points = sampleFace(g.getImageData(0, 0, c.width, c.height), small ? 4 : 2.6);
      const count = points.length / 3;
      const pos = new Float32Array(count * 2);
      const v = new Float32Array(count);
      const seed = new Float32Array(count * 2);
      for (let i = 0; i < count; i++) {
        pos.set([points[i * 3], points[i * 3 + 1]], i * 2);
        v[i] = points[i * 3 + 2];
        seed.set([Math.random(), Math.random()], i * 2);
      }
      const geometry = new Geometry(gl, {
        aPos: { size: 2, data: pos },
        aV: { size: 1, data: v },
        aSeed: { size: 2, data: seed },
      });
      const program = new Program(gl, {
        vertex,
        fragment,
        uniforms,
        transparent: true,
        depthTest: false,
      });
      mesh = new Mesh(gl, { geometry, program, mode: gl.POINTS });
      redraw();
    };
    source.src = faceSrc;
    redraw();

    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", leave);
    window.addEventListener("resize", redraw);
    window.addEventListener("scroll", redraw, { passive: true });
    // reduced motion draws on demand, so route changes need a nudge too
    const observer = reduced ? new MutationObserver(redraw) : null;
    observer?.observe(document.getElementById("app-content") ?? document.body, {
      childList: true,
      subtree: true,
    });

    return () => {
      dead = true;
      cancelAnimationFrame(frame);
      observer?.disconnect();
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", leave);
      window.removeEventListener("resize", redraw);
      window.removeEventListener("scroll", redraw);
      gl.canvas.remove();
    };
  }, []);

  return <div ref={host} aria-hidden="true" className="absolute inset-0" />;
};

export default ParticleFace;
