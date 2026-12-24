// Run: node scripts/test-sample-face.js
import assert from "node:assert/strict";
import { sampleFace } from "../src/components/hero/sampleFace.js";

// 40x40 image: left half transparent, right half a dark-to-bright ramp.
const width = 40;
const height = 40;
const data = new Uint8ClampedArray(width * height * 4);
for (let y = 0; y < height; y++) {
  for (let x = 20; x < width; x++) {
    const l = (x - 20) * 12;
    data.set([l, l, l, 255], (y * width + x) * 4);
  }
}

const pts = sampleFace({ data, width, height }, 1);
assert.ok(pts.length > 0 && pts.length % 3 === 0);
const dark = [];
const bright = [];
for (let i = 0; i < pts.length; i += 3) {
  const [x, y, v] = [pts[i], pts[i + 1], pts[i + 2]];
  assert.ok(x >= 0.5 && x < 1, "transparent pixels are skipped");
  assert.ok(y >= 0 && y < 1);
  assert.ok(v >= 0 && v <= 1);
  // interior only: the silhouette edge is boosted on purpose
  if (x > 0.6 && x < 0.65 && y > 0.2 && y < 0.5) dark.push(v);
  if (x > 0.85 && x < 0.9 && y > 0.2 && y < 0.5) bright.push(v);
}
const mean = (a) => a.reduce((s, n) => s + n, 0) / a.length;
assert.ok(mean(bright) > mean(dark), "brighter input gives higher v");
console.log("sampleFace ok");
