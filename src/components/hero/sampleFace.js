/**
 * Turns a cut-out portrait (transparent background) into particle points.
 * Returns [x, y, v, ...]: x/y in 0..1 of the image, v = brightness 0..1.
 */

const clamp = (n) => Math.min(1, Math.max(0, n));
const hash = (i) => {
  const x = Math.sin(i * 91.7) * 43758.5;
  return x - Math.floor(x);
};

// Separable running-sum box blur.
function boxBlur(src, w, h, r) {
  const pass = (input, len, lines, stride, lineStride) => {
    const out = new Float32Array(input.length);
    for (let l = 0; l < lines; l++) {
      const base = l * lineStride;
      let sum = 0;
      for (let i = -r; i <= r; i++)
        sum += input[base + Math.min(len - 1, Math.max(0, i)) * stride];
      for (let i = 0; i < len; i++) {
        out[base + i * stride] = sum / (2 * r + 1);
        sum +=
          input[base + Math.min(len - 1, i + r + 1) * stride] -
          input[base + Math.max(0, i - r) * stride];
      }
    }
    return out;
  };
  return pass(pass(src, w, h, 1, w), h, w, w, 1);
}

export function sampleFace({ data, width, height }, step) {
  const size = width * height;
  const lum = new Float32Array(size);
  const alpha = new Float32Array(size);
  const red = new Float32Array(size);
  const blue = new Float32Array(size);
  const lumA = new Float32Array(size);
  for (let i = 0; i < size; i++) {
    const k = i * 4;
    const a = data[k + 3] / 255;
    lum[i] = (0.299 * data[k] + 0.587 * data[k + 1] + 0.114 * data[k + 2]) / 255;
    alpha[i] = a;
    lumA[i] = lum[i] * a;
    red[i] = data[k] * a;
    blue[i] = data[k + 2] * a;
  }
  const radius = 7;
  const bAlpha = boxBlur(alpha, width, height, radius);
  const bLum = boxBlur(lumA, width, height, radius);
  const bRed = boxBlur(red, width, height, radius);
  const bBlue = boxBlur(blue, width, height, radius);

  // Stretch contrast using the head only, so a bright shirt can't skew it.
  const head = [];
  for (let y = 0; y < height * 0.65; y += 3)
    for (let x = 0; x < width; x += 3)
      if (alpha[y * width + x] > 0.8) head.push(lum[y * width + x]);
  head.sort((a, b) => a - b);
  const lo = head[Math.floor(head.length * 0.02)] ?? 0;
  const hi = head[Math.floor(head.length * 0.98)] ?? 1;

  const solid = (x, y) =>
    x >= 0 && y >= 0 && x < width && y < height && alpha[y * width + x] > 0.5;

  const points = [];
  let n = 0;
  for (let y = 0; y < height; y += step) {
    for (let x = 0; x < width; x += step) {
      n++;
      const px = x | 0;
      const py = y | 0;
      const i = py * width + px;
      if (alpha[i] < 0.5) continue;

      const local = bLum[i] / bAlpha[i];
      const sharp = lum[i] + 1.6 * (lum[i] - local); // unsharp mask
      let v = Math.pow(clamp((sharp - lo) / (hi - lo || 1)), 0.75);
      // Neutral, light pixels low in the frame are the T-shirt, not skin.
      const shirt = py > height * 0.64 && bRed[i] < bBlue[i] * 1.32 && local > 0.2;
      if (shirt) v *= 0.32;
      const e = 6;
      if (!(solid(px - e, py) && solid(px + e, py) && solid(px, py - e)))
        v = Math.max(v, shirt ? 0.35 : 0.6); // rim keeps dark hair visible

      const fade = clamp((1 - py / height) / 0.3);
      if (hash(n) > (0.3 + 0.7 * v) * fade * (shirt ? 0.55 : 1)) continue;
      points.push(x / width, y / height, v);
    }
  }
  return new Float32Array(points);
}
