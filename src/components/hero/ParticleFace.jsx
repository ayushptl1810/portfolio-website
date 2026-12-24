import { useEffect, useRef } from "react";
import { Renderer, Geometry, Program, Mesh } from "ogl";
import { sampleFace } from "./sampleFace";
import { stageAt } from "./stage";
import { vertex, fragment, fieldVertex, fieldFragment } from "./shaders";
import { FIGURES } from "./figures";

const faceSrc = "/face.webp";
const FADE_MS = 2300; // the portrait finishes as the hero's last line is typed
const SLOTS = 4; // timeline figures that can stand at once
const WORD_HOLD_MS = 1250; // the curtain has covered and swapped the page by then

// random points inside the letters of `text`, as offsets from the screen centre
const spell = (text, out) => {
  const c = document.createElement("canvas");
  c.width = Math.min(window.innerWidth * 0.86, 900);
  c.height = c.width * 0.3;
  const g = c.getContext("2d", { willReadFrequently: true });
  const family = getComputedStyle(document.documentElement).getPropertyValue("--font-display") || "sans-serif";
  g.font = `700 100px ${family}`;
  g.font = `700 ${Math.min(c.height * 0.8, (100 * c.width * 0.96) / g.measureText(text).width)}px ${family}`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillStyle = "#fff";
  g.fillText(text, c.width / 2, c.height / 2);
  const { data } = g.getImageData(0, 0, c.width, c.height);
  const lit = [];
  for (let i = 0; i < data.length; i += 4) if (data[i + 3] > 128) lit.push(i / 4);
  for (let i = 0; i < out.length; i += 2) {
    const at = lit[Math.floor(Math.random() * lit.length)] ?? 0;
    out[i] = (at % c.width) + Math.random() - c.width / 2;
    out[i + 1] = Math.floor(at / c.width) + Math.random() - c.height / 2;
  }
};

/**
 * Fixed background particle layer. On home the particles form the portrait in
 * #face-slot, then regroup into one shape per [data-shape] section. Pages with
 * [data-page-shape] hold their own shape; the rest keep a sparse remainder.
 * During a page change the particles rise over the curtain and spell the name.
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
      renderer = new Renderer({ alpha: true, premultipliedAlpha: true, dpr });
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
      uFrom: { value: 0 },
      uTo: { value: 1 },
      uT: { value: 0 },
      uWord: { value: 0 },
      uAway: { value: 1 },
      uFooter: { value: 1e5 },
      uFig: { value: Array.from({ length: SLOTS }, () => [0, 0, 1, 0]) },
      uKind: { value: Array(SLOTS).fill(0) },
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

    // the cursor only acts while it is over the hero
    const OFF = [-999, -999];
    let mouse = OFF;
    let mesh;
    let image;
    let aspect = 1;
    let frame = 0;
    let dead = false;
    let first = true;
    // the face fades in each time a new slot appears (every home visit)
    let slotSeen = null;
    let fadeStart = 0;
    let pageSeen = null; // shape of the current non-home page
    let stageNow = 0;
    let swarm = null; // { path, start } while a page change is running

    let last = 0;
    const drawn = Array(SLOTS).fill(null); // timeline row held by each figure slot

    const render = (now) => {
      frame = 0;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const w = window.innerWidth;
      const h = window.innerHeight;
      const slot = document.getElementById("face-slot");
      let away = slot && image ? 0 : 1;
      let stage = 0;
      let page = 0;
      let heroBottom = -Infinity;
      if (slot && image) {
        // fit the portrait into the slot, sitting on its bottom edge
        const r = slot.getBoundingClientRect();
        const width = Math.min(r.width, r.height * 0.92 * aspect);
        const height = width / aspect;
        uniforms.uRect.value = [r.left + (r.width - width) / 2, r.bottom - height, width, height];

        const sections = document.querySelectorAll("#app-content [data-shape]");
        heroBottom = sections[0]?.getBoundingClientRect().top ?? h;
        stage = stageAt(Array.from(sections, (el) => el.getBoundingClientRect().top), h);
        if (reduced) stage = Math.round(stage);
        // phones hide the slot: no portrait, just a sparse drift that gathers
        // into the first section's shape
        if (!slot.offsetWidth) {
          away = Math.max(0, 1 - stage);
          stage = Math.max(1, stage);
        }

        uniforms.uFooter.value = document.querySelector("footer")?.getBoundingClientRect().top ?? 1e5;

        // every timeline entry on screen keeps its figure until it is about to
        // leave; rows share the slots in turn
        const rows = w >= 768 ? Array.from(document.querySelectorAll("[data-figure]")) : [];
        const contactTop = sections[sections.length - 1]?.getBoundingClientRect().top ?? Infinity;
        uniforms.uFig.value.forEach((fig, i) => {
          let next = null;
          let nearest = Infinity;
          for (let j = i; j < rows.length; j += SLOTS) {
            const r = rows[j].getBoundingClientRect();
            const distance = Math.abs(r.top + r.height / 2 - h / 2);
            if (distance < nearest) [next, nearest] = [rows[j], distance];
          }
          // a slot's old drawing dissolves before it takes a new row
          if (!drawn[i]?.isConnected || fig[3] < 0.06 || first || reduced) drawn[i] = next;
          const row = drawn[i];
          let target = 0;
          if (row) {
            const r = row.getBoundingClientRect();
            const centre = r.top + r.height / 2;
            const x = row.dataset.figureSide === "left" ? 0.25 : 0.75;
            const size = Math.min(190, r.width * 0.17);
            const inFrame = centre > size * 0.6 && centre < h - size * 0.6;
            if (row === next && inFrame && contactTop > h * 0.5) target = 1;
            uniforms.uKind.value[i] = FIGURES.indexOf(row.dataset.figure);
            [fig[0], fig[1], fig[2]] = [r.left + r.width * x, centre, size];
          }
          // timed in seconds, so the fly-in looks the same at any refresh rate
          fig[3] =
            first || reduced
              ? target
              : Math.max(Math.min(target, fig[3] + dt / 1.4), Math.min(fig[3], Math.max(target, fig[3] - dt / 0.35)));
        });

        // the contact arc waits while a figure is still on show
        const showing = Math.max(...uniforms.uFig.value.map((fig) => fig[3]));
        if (stage > 3) stage = 3 + (stage - 3) * (1 - showing);

        pageSeen = null;
        if (slot !== slotSeen) {
          slotSeen = slot;
          // arriving with the swarm: particles fly in, so no fade
          fadeStart = uniforms.uWord.value > 0 ? now - FADE_MS : now;
          first = true; // start in place rather than flying in from the field
        }
        uniforms.uForm.value = reduced ? 1 : Math.min(1, (now - fadeStart) / FADE_MS);
      } else if (!slot) {
        slotSeen = null;
        uniforms.uFig.value.forEach((fig) => (fig[3] = 0));
        const el = document.querySelector("#app-content [data-page-shape]");
        page = image && el ? Number(el.dataset.pageShape) : 0;
        if (page) {
          away = 0;
          // no swarm to arrive with (typed URL, refresh): gather from scatter
          if (page !== pageSeen && !uniforms.uWord.value && !reduced) uniforms.uAway.value = 1;
        }
        pageSeen = page || null;
      }
      // snap on first frame and for reduced motion, ease otherwise
      const ease = (u, to, rate) => {
        u.value = first || reduced ? to : u.value + (to - u.value) * rate;
      };
      stageNow = first || reduced ? stage : stageNow + (stage - stageNow) * 0.07;
      if (page) {
        uniforms.uFrom.value = uniforms.uTo.value = page;
        uniforms.uT.value = 0;
      } else if (slot) {
        uniforms.uFrom.value = Math.min(Math.floor(stageNow), 3);
        uniforms.uTo.value = uniforms.uFrom.value + 1;
        uniforms.uT.value = stageNow - uniforms.uFrom.value;
      }
      // a page that was gathering eases in even on the very first frame
      if (page) uniforms.uAway.value += (away - uniforms.uAway.value) * (reduced ? 1 : 0.05);
      else ease(uniforms.uAway, away, 0.09);

      if (swarm) {
        const age = now - swarm.start;
        if (age > WORD_HOLD_MS && (window.location.pathname === swarm.path || age > 4000)) swarm = null;
      }
      uniforms.uWord.value = swarm
        ? Math.min(1, uniforms.uWord.value + dt / 0.75)
        : Math.max(0, uniforms.uWord.value - dt / 1.1);
      if (!swarm && uniforms.uWord.value < 0.05) el.style.zIndex = 0;
      first = false;

      uniforms.uMouse.value = mouse[1] < heroBottom ? mouse : OFF;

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
    const travel = (e) => {
      if (!mesh || reduced) return;
      const { aWord } = mesh.geometry.attributes;
      spell(e.detail.label, aWord.data);
      aWord.needsUpdate = true;
      swarm = { path: e.detail.path, start: performance.now() };
      el.style.zIndex = 62; // above the transition curtain
    };
    const move = (e) => {
      if (e.pointerType === "mouse") mouse = [e.clientX, e.clientY];
    };
    const leave = () => {
      mouse = OFF;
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
        aWord: { size: 2, data: new Float32Array(count * 2) },
      });
      const program = new Program(gl, {
        vertex,
        fragment,
        uniforms,
        transparent: true,
        depthTest: false,
      });
      program.setBlendFunc(gl.ONE, gl.ONE); // additive, so dense areas bloom
      mesh = new Mesh(gl, { geometry, program, mode: gl.POINTS });
      // the swarm spells the page name, so the curtain drops its own label
      if (!reduced) document.documentElement.classList.add("swarm");
      redraw();
    };
    source.src = faceSrc;
    redraw();

    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", leave);
    window.addEventListener("resize", redraw);
    window.addEventListener("pagetravel", travel);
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
      window.removeEventListener("pagetravel", travel);
      document.documentElement.classList.remove("swarm");
      window.removeEventListener("scroll", redraw);
      gl.canvas.remove();
    };
  }, []);

  return <div ref={host} aria-hidden="true" className="fixed inset-0 z-0 pointer-events-none" />;
};

export default ParticleFace;
