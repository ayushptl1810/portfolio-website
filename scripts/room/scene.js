import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

// Source of the hero room picture (src/assets/hero-room@*). The site ships the
// baked image, not three.js. To change the room: edit this file, then
//   npx vite  ->  open http://localhost:5173/scripts/room/bake.html
// which downloads hero-room.png; then run scripts/room/encode.sh on it.

const LOOK = new THREE.Vector3(0, 1.6, 0);
const CAM_OFFSET = new THREE.Vector3(10, 8.5, 10);

const std = (color, extra) =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.75, metalness: 0.05, ...extra });
const neon = (color) => new THREE.MeshBasicMaterial({ color, toneMapped: false });

function mesh(geo, mat, pos = [0, 0, 0], rot) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(...pos);
  if (rot) m.rotation.set(...rot);
  return m;
}
// Soft-cornered box: reads as "stylised diorama" instead of raw cubes.
const bx = (w, h, d, mat, pos, rot) =>
  mesh(new RoundedBoxGeometry(w, h, d, 2, Math.min(0.04, Math.min(w, h, d) * 0.3)), mat, pos, rot);
const flat = (w, h, d, mat, pos, rot) => mesh(new THREE.BoxGeometry(w, h, d), mat, pos, rot);
const at = (obj, x, y, z) => {
  obj.position.set(x, y, z);
  return obj;
};

function canvasTexture(w, h, draw) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d"));
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// Additive radial glow sprite (monitor halo etc).
const glow = (color, w, h, pos, rot) =>
  mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshBasicMaterial({
      map: canvasTexture(128, 128, (g) => {
        const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
        r.addColorStop(0, color);
        r.addColorStop(1, "rgba(0,0,0,0)");
        g.fillStyle = r;
        g.fillRect(0, 0, 128, 128);
      }),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
    }),
    pos,
    rot,
  );

// Gamepad lying on a surface: body, two grips angled back, sticks, face buttons, d-pad.
function controller() {
  const shell = std("#f4f4f5", { roughness: 0.45 });
  const black = std("#111018", { roughness: 0.6 });
  const pad = new THREE.Group();
  pad.add(bx(0.2, 0.045, 0.1, shell, [0, 0, 0]));
  [-1, 1].forEach((s) => {
    const grip = mesh(new THREE.CapsuleGeometry(0.035, 0.07, 4, 10), shell, [s * 0.075, -0.005, 0.06], [Math.PI / 2, 0, s * 0.35]);
    pad.add(grip);
    pad.add(mesh(new THREE.CylinderGeometry(0.018, 0.02, 0.025, 12), black, [s * 0.04, 0.03, 0.025]));
  });
  [[0.075, -0.025, "#34d399"], [0.095, -0.005, "#f87171"], [0.055, -0.005, "#60a5fa"], [0.075, 0.015, "#facc15"]].forEach(
    ([x, z, c]) => pad.add(mesh(new THREE.SphereGeometry(0.008, 8, 6), std(c), [x, 0.025, z])),
  );
  pad.add(flat(0.04, 0.01, 0.012, black, [-0.075, 0.025, -0.01]));
  pad.add(flat(0.012, 0.01, 0.04, black, [-0.075, 0.025, -0.01]));
  pad.scale.setScalar(1.3);
  pad.position.set(-2.55, 0.485, 0.75);
  pad.rotation.y = Math.PI / 2 + 0.35; // grips point into the room
  return pad;
}

function buildRoom(scene) {
  const dark = std("#1a1626");
  const wall = std("#2a2350");
  const wood = std("#3a2c55");
  const red = std("#c8102e");
  const white = std("#f4f4f5");
  const purple = neon("#b26bff");
  const blue = neon("#4f8bff");
  const pink = neon("#ff4fd8");
  const cyan = neon("#3ff3ff");

  // Shell: thick base slab with plank floor, two walls, LED coves.
  const planks = canvasTexture(512, 512, (g) => {
    for (let y = 0, i = 0; y < 512; y += 64, i++) {
      for (let x = -((i * 97) % 256), j = 0; x < 512; x += 256, j++) {
        const l = 17 + ((i * 3 + j * 5) % 4) * 2;
        g.fillStyle = `hsl(258 30% ${l}%)`;
        g.fillRect(x, y, 256, 64);
        g.fillStyle = "rgba(0,0,0,0.35)";
        g.fillRect(x, y, 2, 64);
      }
      g.fillRect(0, y, 512, 2);
    }
  });
  scene.add(
    bx(6.4, 0.45, 6.4, std("#151027"), [0, -0.225, 0]),
    mesh(new THREE.PlaneGeometry(6, 6), std("#ffffff", { map: planks }), [0, 0.002, 0], [-Math.PI / 2, 0, 0]),
    flat(6.4, 4, 0.25, wall, [0, 2, -3.075]),
    flat(0.25, 4, 6.4, wall, [-3.075, 2, 0]),
    // Baseboards
    flat(6, 0.12, 0.04, dark, [0, 0.06, -2.93]),
    flat(0.04, 0.12, 6, dark, [-2.93, 0.06, 0]),
    // Ceiling coves
    flat(6, 0.04, 0.04, purple, [0, 3.92, -2.92]),
    flat(0.04, 0.04, 6, blue, [-2.92, 3.92, 0]),
    // Glowing slab rim on the two open edges
    flat(6.42, 0.035, 0.035, cyan, [0, 0, 3.2]),
    flat(0.035, 0.035, 6.42, pink, [3.2, 0, 0]),
    // Rug with a ring
    mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.02, 48), std("#3b1f6e"), [0.3, 0.012, -0.6]),
    mesh(new THREE.TorusGeometry(1.3, 0.025, 6, 64), std("#7c3aed"), [0.3, 0.025, -0.6], [Math.PI / 2, 0, 0]),
  );

  // Window with a night skyline on the back wall.
  const night = canvasTexture(256, 256, (g) => {
    const sky = g.createLinearGradient(0, 0, 0, 256);
    sky.addColorStop(0, "#0b1033");
    sky.addColorStop(1, "#5b2a8c");
    g.fillStyle = sky;
    g.fillRect(0, 0, 256, 256);
    g.fillStyle = "#fff";
    const rnd = (n) => Math.abs(Math.sin(n * 12.9898) * 43758.5453) % 1;
    for (let i = 0; i < 18; i++) {
      g.globalAlpha = 0.4 + rnd(i + 7) * 0.6;
      g.fillRect(rnd(i) * 256, rnd(i + 99) * 120, 1.5, 1.5);
    }
    g.globalAlpha = 1;
    g.fillStyle = "#fde9b7";
    g.beginPath();
    g.arc(190, 60, 22, 0, Math.PI * 2);
    g.fill();
    // A few chunky buildings with sparse lit windows.
    [[0, 70, 110], [62, 50, 70], [104, 64, 135], [160, 44, 85], [196, 60, 120]].forEach(([x, w, h], i) => {
      g.fillStyle = "#140b2b";
      g.fillRect(x, 256 - h, w, h);
      g.fillStyle = i % 2 ? "#ffd27a" : "#7dd3fc";
      for (let k = 0; k < 4; k++) g.fillRect(x + 10 + ((k * 17) % (w - 20)), 256 - h + 14 + k * 22, 6, 8);
    });
    // Glass reflection streaks.
    g.fillStyle = "rgba(255,255,255,0.08)";
    g.beginPath();
    g.moveTo(30, 0);
    g.lineTo(90, 0);
    g.lineTo(0, 120);
    g.lineTo(0, 40);
    g.fill();
  });
  // Recessed glass, chunky frame, cross mullions, sill, curtains on a rod.
  const wx = -1.95;
  const wy = 2.35;
  const frame = std("#e8e1f5");
  const curtain = std("#7c3aed", { roughness: 0.95 });
  scene.add(
    mesh(new THREE.PlaneGeometry(1.2, 1.2), new THREE.MeshBasicMaterial({ map: night, toneMapped: false }), [wx, wy, -2.945]),
    bx(1.36, 0.08, 0.14, frame, [wx, wy + 0.64, -2.89]),
    bx(1.36, 0.08, 0.14, frame, [wx, wy - 0.64, -2.89]),
    bx(0.08, 1.36, 0.14, frame, [wx - 0.64, wy, -2.89]),
    bx(0.08, 1.36, 0.14, frame, [wx + 0.64, wy, -2.89]),
    flat(1.2, 0.035, 0.05, frame, [wx, wy, -2.93]),
    flat(0.035, 1.2, 0.05, frame, [wx, wy, -2.93]),
    bx(1.5, 0.05, 0.2, frame, [wx, wy - 0.7, -2.86]),
    mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.9, 8), dark, [wx, wy + 0.82, -2.82], [0, 0, Math.PI / 2]),
    ...[-1, 1].flatMap((s) =>
      [0, 1, 2].map((k) =>
        mesh(
          new THREE.CylinderGeometry(0.06, 0.07, 1.75, 10),
          curtain,
          [wx + s * (0.78 + k * 0.08), wy - 0.05, -2.8 - (k % 2) * 0.04],
        ),
      ),
    ),
  );

  // Plant in the back corner: pot + fan of leaves.
  const leaf = std("#2f9e5b", { flatShading: true });
  scene.add(
    mesh(new THREE.CylinderGeometry(0.22, 0.17, 0.4, 16), std("#e8e1f5"), [-2.4, 0.2, -2.4]),
    ...Array.from({ length: 7 }, (_, i) => {
      const a = (i / 7) * Math.PI * 2;
      return mesh(
        new THREE.ConeGeometry(0.07, 0.6, 5),
        leaf,
        [-2.4 + Math.cos(a) * 0.1, 0.65, -2.4 + Math.sin(a) * 0.1],
        [Math.sin(a) * 0.45, 0, -Math.cos(a) * 0.45],
      );
    }),
  );

  // Desk, chair, under-desk glow.
  scene.add(
    bx(2.6, 0.1, 1.1, wood, [0.3, 1.0, -2.4]),
    ...[-1.2, 1.2].flatMap((dx) =>
      [-0.45, 0.45].map((dz) => bx(0.08, 0.95, 0.08, dark, [0.3 + dx, 0.475, -2.4 + dz])),
    ),
    flat(2.5, 0.03, 0.03, cyan, [0.3, 0.93, -1.86]),
    glow("rgba(63,243,255,0.5)", 2.8, 1.4, [0.3, 0.01, -2.2], [-Math.PI / 2, 0, 0]),
    mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.45, 8), dark, [0, 0.27, -1.3]),
    ...[0, 1, 2, 3, 4].map((i) =>
      bx(0.34, 0.035, 0.06, dark, [0, 0.04, -1.3], [0, (i / 5) * Math.PI * 2, 0]),
    ),
    bx(0.62, 0.12, 0.62, std("#3a1a66"), [0, 0.55, -1.3]),
    bx(0.62, 0.85, 0.12, std("#3a1a66"), [0, 1.02, -1.0]),
    bx(0.4, 0.14, 0.1, std("#3a1a66"), [0, 1.52, -0.98]),
    flat(0.08, 0.75, 0.13, pink, [0, 1.02, -1.0]),
    ...[-1, 1].map((s) => bx(0.06, 0.06, 0.45, dark, [s * 0.33, 0.78, -1.3])),
  );

  // PC tower: glass side showing the build, RGB fans on the front.
  const pcSide = canvasTexture(340, 380, (g) => {
    g.fillStyle = "#0b0816";
    g.fillRect(0, 0, 340, 380);
    g.fillStyle = "#17122b";
    g.fillRect(40, 20, 260, 250); // motherboard
    g.strokeStyle = "#3ff3ff";
    g.lineWidth = 6;
    g.beginPath();
    g.arc(170, 90, 38, 0, Math.PI * 2); // CPU cooler ring
    g.stroke();
    ["#ff4fd8", "#b26bff"].forEach((c, i) => {
      g.fillStyle = c;
      g.fillRect(240 + i * 18, 40, 8, 100); // RAM sticks
    });
    g.fillStyle = "#2a2342";
    g.fillRect(30, 170, 270, 56); // GPU
    g.fillStyle = "#b26bff";
    g.fillRect(30, 222, 270, 4);
    g.strokeStyle = "#4a3f6b";
    g.lineWidth = 3;
    [90, 170, 250].forEach((x) => {
      g.beginPath();
      g.arc(x, 198, 22, 0, Math.PI * 2);
      g.stroke();
    });
    g.fillStyle = "#120d22";
    g.fillRect(20, 300, 300, 70); // PSU shroud
    g.strokeStyle = "#3a3358";
    g.lineWidth = 8;
    g.strokeRect(4, 4, 332, 372);
  });
  const pcFront = canvasTexture(168, 380, (g) => {
    g.fillStyle = "#120e20";
    g.fillRect(0, 0, 168, 380);
    [70, 180, 290].forEach((y, i) => {
      g.strokeStyle = ["#ff4fd8", "#b26bff", "#3ff3ff"][i];
      g.lineWidth = 7;
      g.shadowColor = g.strokeStyle;
      g.shadowBlur = 12;
      g.beginPath();
      g.arc(84, y, 44, 0, Math.PI * 2);
      g.stroke();
    });
  });
  const pcFace = (map) =>
    std("#ffffff", { map, emissive: "#ffffff", emissiveMap: map, emissiveIntensity: 0.9 });
  scene.add(
    mesh(new THREE.BoxGeometry(0.42, 0.95, 0.85), [pcSide, null, null, null, pcFront, null].map((m) => (m ? pcFace(m) : dark)), [2.2, 0.5, -2.45]),
    ...[-1, 1].flatMap((sx) => [-1, 1].map((sz) => bx(0.06, 0.03, 0.06, dark, [2.2 + sx * 0.15, 0.015, -2.45 + sz * 0.35]))),
  );

  // Monitor with code on screen, glow halo, speakers, keyboard, mouse.
  const code = canvasTexture(512, 288, (g) => {
    g.fillStyle = "#0a0618";
    g.fillRect(0, 0, 512, 288);
    g.font = "bold 22px monospace";
    g.fillStyle = "#c084fc";
    g.fillText("> ayush.dev", 20, 36);
    const cols = ["#c084fc", "#60a5fa", "#34d399", "#f472b6", "#e5e7eb"];
    for (let i = 0, y = 64; i < 9; i++, y += 24) {
      let x = 20 + (i % 3) * 24;
      for (let j = 0; j < 2 + ((i * 7) % 3); j++) {
        const w = 30 + ((i * 37 + j * 53) % 90);
        g.fillStyle = cols[(i + j) % cols.length];
        g.fillRect(x, y, w, 10);
        x += w + 12;
      }
    }
  });
  scene.add(
    glow("rgba(178,107,255,0.9)", 2.6, 1.7, [0.3, 1.85, -2.9]),
    bx(0.12, 0.3, 0.12, dark, [0.3, 1.2, -2.65]),
    bx(0.5, 0.03, 0.3, dark, [0.3, 1.065, -2.6]),
    bx(1.5, 0.86, 0.06, dark, [0.3, 1.78, -2.7]),
    mesh(
      new THREE.PlaneGeometry(1.4, 0.76),
      new THREE.MeshBasicMaterial({ map: code, toneMapped: false }),
      [0.3, 1.78, -2.665],
    ),
    ...[-0.65, 1.25].flatMap((x) => [
      bx(0.2, 0.34, 0.2, dark, [x, 1.22, -2.65]),
      mesh(new THREE.CircleGeometry(0.06, 20), std("#2d2647"), [x, 1.27, -2.549]),
      mesh(new THREE.CircleGeometry(0.03, 16), std("#2d2647"), [x, 1.14, -2.549]),
    ]),
    bx(0.9, 0.04, 0.28, dark, [0.3, 1.07, -2.05]),
    flat(0.92, 0.01, 0.3, purple, [0.3, 1.055, -2.05]),
    bx(0.36, 0.01, 0.3, std("#241d3d"), [1.0, 1.055, -2.05]),
    mesh(new THREE.SphereGeometry(0.05, 16, 10).scale(0.8, 0.5, 1.2), dark, [1.0, 1.08, -2.05]),
  );

  // Headphones on a stand, phone, mug, desk lamp.
  const hx = 1.45;
  const hz = -2.25;
  scene.add(
    mesh(new THREE.CylinderGeometry(0.1, 0.11, 0.025, 20), dark, [hx, 1.063, hz]),
    mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.42, 8), dark, [hx, 1.27, hz]),
    mesh(new THREE.TorusGeometry(0.13, 0.025, 8, 24, Math.PI), std("#2b2540"), [hx, 1.36, hz]),
    ...[-1, 1].flatMap((s) => [
      mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.06, 20), std("#2b2540"), [hx + s * 0.14, 1.3, hz], [0, 0, Math.PI / 2]),
      mesh(new THREE.TorusGeometry(0.07, 0.01, 6, 20), pink, [hx + s * 0.172, 1.3, hz], [0, Math.PI / 2, 0]),
    ]),
    bx(0.24, 0.025, 0.44, dark, [-0.75, 1.0625, -2.15]),
    mesh(new THREE.PlaneGeometry(0.2, 0.4), blue, [-0.75, 1.077, -2.15], [-Math.PI / 2, 0, 0]),
    mesh(new THREE.CylinderGeometry(0.06, 0.055, 0.14, 16), white, [-0.3, 1.12, -1.95]),
    mesh(new THREE.TorusGeometry(0.035, 0.012, 6, 12), white, [-0.37, 1.12, -1.95], [0, 0, Math.PI / 2]),
  );

  // Left wall: two posters, wall TV with the console below it.
  const poster = (draw) => canvasTexture(180, 256, draw);
  const p1 = poster((g) => {
    const gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, "#ff4fd8");
    gr.addColorStop(1, "#4f1d96");
    g.fillStyle = gr;
    g.fillRect(0, 0, 180, 256);
    g.fillStyle = "#ffe08a";
    g.beginPath();
    g.arc(90, 100, 46, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#1a0b33";
    g.beginPath();
    g.moveTo(0, 200);
    g.lineTo(60, 130);
    g.lineTo(110, 190);
    g.lineTo(150, 150);
    g.lineTo(180, 190);
    g.lineTo(180, 256);
    g.lineTo(0, 256);
    g.fill();
    g.fillStyle = "#fff";
    g.font = "bold 22px monospace";
    g.textAlign = "center";
    g.fillText("LEVEL UP", 90, 36);
  });
  const p2 = poster((g) => {
    g.fillStyle = "#0f172a";
    g.fillRect(0, 0, 180, 256);
    g.strokeStyle = "#3ff3ff";
    g.lineWidth = 6;
    g.strokeRect(24, 60, 132, 132);
    g.strokeStyle = "#ff4fd8";
    g.beginPath();
    g.arc(90, 126, 40, 0, Math.PI * 2);
    g.stroke();
    g.fillStyle = "#e5e7eb";
    g.font = "bold 20px monospace";
    g.textAlign = "center";
    g.fillText("PLAYER 1", 90, 230);
  });
  const tvTex = canvasTexture(512, 288, (g) => {
    const sky = g.createLinearGradient(0, 0, 0, 170);
    sky.addColorStop(0, "#1e0b4b");
    sky.addColorStop(1, "#ff4fd8");
    g.fillStyle = sky;
    g.fillRect(0, 0, 512, 170);
    g.fillStyle = "#ffcf5a";
    g.beginPath();
    g.arc(256, 150, 70, Math.PI, 0);
    g.fill();
    g.fillStyle = "#1e0b4b";
    for (let y = 110; y < 170; y += 14) g.fillRect(186, y, 140, 4);
    g.fillStyle = "#0d0626";
    g.fillRect(0, 170, 512, 118);
    g.strokeStyle = "#b26bff";
    g.lineWidth = 2;
    for (let y = 178; y < 288; y += (y - 160) * 0.35) {
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(512, y);
      g.stroke();
    }
    for (let x = -600; x <= 1100; x += 80) {
      g.beginPath();
      g.moveTo(256, 170);
      g.lineTo(x, 288);
      g.stroke();
    }
    g.fillStyle = "#fff";
    g.font = "bold 28px monospace";
    g.textAlign = "center";
    g.fillText("PRESS START", 256, 60);
  });
  const wallArt = (map, w, h, pos) =>
    mesh(new THREE.PlaneGeometry(w, h), std("#ffffff", { map, roughness: 0.6 }), pos, [0, Math.PI / 2, 0]);
  scene.add(
    bx(0.03, 0.92, 0.66, dark, [-2.935, 2.2, -1.55]),
    wallArt(p1, 0.6, 0.86, [-2.915, 2.2, -1.55]),
    bx(0.03, 0.92, 0.66, dark, [-2.935, 2.2, -0.65]),
    wallArt(p2, 0.6, 0.86, [-2.915, 2.2, -0.65]),
    // TV + screen
    bx(0.07, 0.95, 1.65, dark, [-2.89, 1.6, 1.2]),
    glow("rgba(255,79,216,0.55)", 2.4, 1.5, [-2.92, 1.6, 1.2], [0, Math.PI / 2, 0]),
    mesh(new THREE.PlaneGeometry(1.55, 0.87), new THREE.MeshBasicMaterial({ map: tvTex, toneMapped: false }), [-2.85, 1.6, 1.2], [0, Math.PI / 2, 0]),
    // Media cabinet, console, cable up to the TV, controller
    bx(0.5, 0.45, 1.5, dark, [-2.65, 0.225, 1.2]),
    flat(0.02, 0.02, 1.45, blue, [-2.39, 0.44, 1.2]),
    bx(0.36, 0.55, 0.12, white, [-2.67, 0.725, 1.75]),
    bx(0.37, 0.55, 0.03, dark, [-2.67, 0.725, 1.75]),
    flat(0.37, 0.02, 0.13, blue, [-2.67, 0.46, 1.75]),
    flat(0.025, 0.7, 0.025, dark, [-2.9, 0.75, 1.6]),
    controller(),
  );

  // Neon "GG" sign above the TV, scarf on the back wall.
  const gg = canvasTexture(256, 128, (g) => {
    g.font = "bold 96px monospace";
    g.textAlign = "center";
    g.shadowColor = "#3ff3ff";
    g.shadowBlur = 18;
    g.fillStyle = "#c9fdff";
    g.fillText("GG", 128, 100);
  });
  const scarfTex = canvasTexture(512, 72, (g) => {
    g.fillStyle = "#c8102e";
    g.fillRect(0, 0, 512, 72);
    g.fillStyle = "#ffffff";
    [12, 40, 456, 484].forEach((x) => g.fillRect(x, 0, 16, 72));
    g.font = "bold 40px sans-serif";
    g.textAlign = "center";
    g.fillText("MAN UNITED", 256, 54);
  });
  scene.add(
    glow("rgba(63,243,255,0.55)", 1.6, 1.0, [-2.93, 2.8, 1.2], [0, Math.PI / 2, 0]),
    mesh(
      new THREE.PlaneGeometry(1.0, 0.5),
      new THREE.MeshBasicMaterial({ map: gg, transparent: true, toneMapped: false }),
      [-2.92, 2.8, 1.2],
      [0, Math.PI / 2, 0],
    ),
    flat(2.0, 0.26, 0.03, new THREE.MeshStandardMaterial({ map: scarfTex, roughness: 0.9 }), [0.3, 3.1, -2.93]),
    ...[-0.62, 1.22].flatMap((x) => [
      flat(0.26, 0.7, 0.03, red, [x, 2.75, -2.92]),
      flat(0.26, 0.06, 0.035, white, [x, 2.55, -2.915]),
    ]),
  );

  // Beanbag and a proper football: white ball with 12 black pentagon patches.
  const R = 0.2;
  const phi = (1 + Math.sqrt(5)) / 2;
  const patchDirs = [
    [0, 1, phi], [0, -1, phi], [0, 1, -phi], [0, -1, -phi],
    [1, phi, 0], [-1, phi, 0], [1, -phi, 0], [-1, -phi, 0],
    [phi, 0, 1], [-phi, 0, 1], [phi, 0, -1], [-phi, 0, -1],
  ];
  const ballMat = std("#0b0b10", { roughness: 0.5 });
  const fb = new THREE.Group();
  fb.add(mesh(new THREE.SphereGeometry(R, 32, 20), std("#f8fafc", { roughness: 0.5 })));
  patchDirs.forEach((d) => {
    const n = new THREE.Vector3(...d).normalize();
    const p = mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.02, 5), ballMat);
    p.position.copy(n).multiplyScalar(R - 0.006);
    p.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), n);
    fb.add(p);
  });
  fb.position.set(0.9, R, 1.6);
  fb.rotation.set(0.4, 0.3, 0);
  scene.add(
    fb,
    mesh(new THREE.SphereGeometry(0.6, 24, 16).scale(1, 0.6, 1), std("#6d28d9", { roughness: 0.9 }), [-1.45, 0.3, 1.25]),
  );

  // Lighting: sky/ground fill, one shadow-casting key, coloured accents.
  const key = at(new THREE.DirectionalLight("#fff1e6", 1.4), 6, 9, 4);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 30 });
  key.shadow.bias = -0.0005;
  key.shadow.normalBias = 0.02;
  key.shadow.radius = 4;
  scene.add(
    new THREE.HemisphereLight("#b8a8ff", "#1a1033", 1.1),
    key,
    at(new THREE.PointLight("#b26bff", 18), -1.5, 3, -1.5),
    at(new THREE.PointLight("#4f8bff", 10), 1.5, 2.5, 0.5),
    at(new THREE.PointLight("#c084fc", 6), 0.3, 1.9, -2.2),
    at(new THREE.PointLight("#3ff3ff", 3), -2.4, 2.8, 1.2),
    at(new THREE.PointLight("#ff4fd8", 5), -2.2, 1.6, 1.2),
    at(new THREE.PointLight("#7aa2ff", 3), -1.95, 2.3, -2.3),
  );

  // Every lit mesh casts and receives; emissive-look (basic) ones don't need to.
  scene.traverse((o) => {
    if (o.isMesh && !o.material.isMeshBasicMaterial) o.castShadow = o.receiveShadow = true;
  });
}

// Render once at a fixed size onto a transparent canvas.
export function renderRoom(w, h) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1);
  renderer.setSize(w, h);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  buildRoom(scene);
  const aspect = w / h;
  const viewH = Math.max(9, 10.5 / aspect);
  const camera = new THREE.OrthographicCamera(
    (-viewH * aspect) / 2,
    (viewH * aspect) / 2,
    viewH / 2,
    -viewH / 2,
    0.1,
    100,
  );
  camera.position.copy(LOOK).add(CAM_OFFSET);
  camera.lookAt(LOOK);
  renderer.render(scene, camera);
  return renderer.domElement;
}
