// One small drawing per timeline entry. Order matters: the index is uKind.
export const FIGURES = [
  "lake",
  "drone",
  "tracking",
  "brainwave",
  "network",
  "brain",
  "shield",
  "browser",
  "paper",
];

// Each drawing places a particle in local coordinates, about -1.15..1.15 wide
// and -0.6..0.6 tall. s runs along a stroke, part picks the stroke, q picks a
// repeat within it. gold marks accent particles.
export const figureGLSL = /* glsl */ `
  vec2 boxEdge(vec2 c, vec2 half_, float s) {
    float t = s * 4.0;
    float f = fract(t) * 2.0 - 1.0;
    if (t < 1.0) return c + vec2(f * half_.x, -half_.y);
    if (t < 2.0) return c + vec2(half_.x, f * half_.y);
    if (t < 3.0) return c + vec2(-f * half_.x, half_.y);
    return c + vec2(-half_.x, -f * half_.y);
  }

  vec2 oval(vec2 c, vec2 r, float s) {
    return c + vec2(cos(s * TAU), sin(s * TAU)) * r;
  }

  vec2 lake(float s, float part, float q, inout float alpha, inout float gold) {
    if (part < 0.34) {
      float x = (s * 2.0 - 1.0) * 1.15;
      float peak = max(max(0.5 - abs(x + 0.38) * 0.95, 0.36 - abs(x - 0.34) * 0.8), 0.16 - abs(x - 0.92) * 0.6);
      peak = max(peak, 0.0) + sin(x * 23.0) * 0.014 + sin(x * 47.0) * 0.008;
      alpha *= smoothstep(1.15, 0.8, abs(x));
      return vec2(x, -0.1 - peak);
    }
    if (part < 0.87) {
      float t = fract(floor(q * 5.0) / 5.0 + uTime * 0.045);
      alpha *= (1.0 - t) * smoothstep(0.0, 0.12, t);
      return oval(vec2(0.0, 0.22), vec2(t, t * 0.3), s);
    }
    gold = 1.0;
    float bob = sin(uTime * 1.6) * 0.015;
    if (q < 0.4) return oval(vec2(0.0, 0.2 + bob), vec2(0.07, 0.028), s);
    if (q < 0.75) return vec2(0.0, 0.2 + bob - s * 0.26);
    float pulse = 0.5 + 0.5 * sin(uTime * 3.0);
    alpha *= 0.4 + pulse;
    return oval(vec2(0.0, -0.07 + bob), vec2(0.025) * fract(q * 9.0) * (1.0 + pulse), s);
  }

  vec2 drone(float s, float part, float q, inout float alpha, inout float gold) {
    float bob = sin(uTime * 1.4) * 0.035;
    vec2 body = vec2(0.0, -0.22 + bob);
    if (part < 0.22) return oval(vec2(0.0, 0.4), vec2(0.62, 0.15) * (q < 0.7 ? 1.0 : 0.68), s);
    if (part < 0.32) { // the H on the pad
      if (q < 0.66) return vec2(q < 0.33 ? -0.13 : 0.13, 0.4 + (s - 0.5) * 0.13);
      return vec2((s - 0.5) * 0.26, 0.4);
    }
    if (part < 0.42) return oval(body, vec2(0.14, 0.075), s);
    float i = floor(q * 4.0);
    float outer = mod(i, 2.0) < 0.5 ? 1.0 : 0.0;
    vec2 hub = vec2((i < 2.0 ? -1.0 : 1.0) * mix(0.36, 0.62, outer), body.y + mix(0.02, -0.1, outer));
    if (part < 0.6) return mix(body, hub, s);
    if (part < 0.86) {
      alpha *= 0.7;
      return oval(hub + vec2(0.0, -0.035), vec2(0.22 * sqrt(fract(s * 7.0)), 0.032), s + uTime * 2.5);
    }
    gold = 1.0; // landing beam
    float t = fract(s + uTime * 0.35);
    alpha *= step(0.5, fract(t * 7.0)) * (1.0 - t * 0.5);
    return vec2(0.0, mix(body.y + 0.1, 0.37, t));
  }

  vec2 tracking(float s, float part, float q, inout float alpha, inout float gold) {
    float i = floor(q * 3.0);
    float middle = abs(i - 1.0) < 0.5 ? -0.18 : 0.14;
    vec2 c = vec2((i - 1.0) * 0.72 + sin(uTime * 0.5 + i * 2.1) * 0.13,
                  middle + cos(uTime * 0.4 + i) * 0.07);
    if (part < 0.16) return oval(c + vec2(0.0, -0.11), vec2(0.05), s);
    if (part < 0.34) {
      if (s < 0.5) return vec2(c.x, c.y - 0.06 + s * 0.3);
      float leg = fract(s * 8.0);
      return c + vec2((s < 0.75 ? -0.06 : 0.06) * leg, 0.09 + leg * 0.11);
    }
    if (part < 0.86) { // bounding box corners only
      gold = 1.0;
      vec2 half_ = vec2(0.22, 0.31);
      vec2 p = boxEdge(c + vec2(0.0, 0.01), half_, s);
      vec2 d = abs(p - c - vec2(0.0, 0.01)) / half_;
      alpha *= step(0.55, min(d.x, d.y));
      return p;
    }
    alpha *= (1.0 - s) * 0.8; // trail
    return c + vec2(-cos(uTime * 0.5 + i * 2.1) * s * 0.4, 0.24);
  }

  vec2 brainwave(float s, float part, float q, inout float alpha, inout float gold) {
    float i = floor(q * 3.0);
    float x = (s * 2.0 - 1.0) * 1.15;
    float swell = sin(x * 2.6 - uTime * 0.9 + i * 2.0);
    float amp = 0.1 * (0.3 + 0.9 * swell * swell);
    float y = (i - 1.0) * 0.32
      + sin(x * (15.0 + i * 6.0) - uTime * 3.0) * amp
      + sin(x * 39.0 + i * 3.0 - uTime * 4.0) * amp * 0.4;
    alpha *= smoothstep(1.15, 0.75, abs(x));
    gold = abs(i - 1.0) < 0.5 ? 1.0 : 0.0;
    return vec2(x, y);
  }

  vec2 network(float s, float part, float q, inout float alpha, inout float gold) {
    float i = floor(q * 6.0);
    float a = i / 6.0 * TAU + 0.3;
    vec2 node = vec2(cos(a) * 0.92, sin(a) * 0.46);
    float faulty = step(3.5, i) * step(i, 4.5);
    if (part < 0.3) {
      alpha *= 0.4 * (1.0 - 0.6 * faulty);
      return node * s;
    }
    if (part < 0.6) {
      gold = faulty;
      alpha *= 1.0 - 0.5 * faulty * step(0.0, sin(uTime * 7.0));
      return oval(node, vec2(0.085), s);
    }
    if (part < 0.78) {
      gold = 1.0;
      return oval(vec2(0.0), vec2(q < 0.5 ? 0.16 : 0.1), s);
    }
    // updates travel inward, each node on its own clock
    float t = fract(uTime * (0.2 + 0.07 * fract(i * 0.37)) + i * 0.41);
    alpha *= sin(t * 3.14159265) * (1.0 - faulty);
    return oval(node * (1.0 - t), vec2(0.03 * fract(s * 9.0)), s);
  }

  vec2 brain(float s, float part, float q, inout float alpha, inout float gold) {
    if (part < 0.42) {
      float a = s * TAU;
      float bump = 1.0 + 0.085 * abs(sin(a * 6.0));
      return vec2(cos(a) * 0.82, sin(a) * (sin(a) > 0.0 ? 0.34 : 0.5) - 0.06) * bump;
    }
    if (part < 0.8) { // folds
      float j = floor(q * 5.0);
      float x = (s * 2.0 - 1.0) * (0.68 - abs(j - 2.0) * 0.13);
      return vec2(x, -0.4 + j * 0.15 + sin(x * 11.0 + j * 2.4) * 0.055);
    }
    if (part < 0.87) return vec2(0.22 + s * 0.14 + (q < 0.5 ? 0.0 : 0.1), 0.24 + s * 0.34);
    gold = 1.0; // firing
    float a = fract(s * 7.13) * TAU;
    float r = sqrt(q);
    float spark = 0.5 + 0.5 * sin(uTime * 2.5 + s * 60.0);
    alpha *= spark * spark * spark * spark * 1.6;
    return vec2(cos(a) * 0.68 * r, sin(a) * 0.32 * r - 0.1);
  }

  vec2 shieldEdge(float s) {
    float x = fract(s * 4.0);
    if (s < 0.25) return vec2(mix(-0.5, 0.5, x), -0.5 + sin(x * TAU) * 0.035);
    if (s < 0.5) return vec2(0.5 * cos(x * 1.5708), mix(-0.5, 0.56, x) - 0.06 * sin(x * 3.14159265));
    if (s < 0.75) return vec2(-0.5 * sin(x * 1.5708), mix(0.56, -0.5, x) - 0.06 * sin(x * 3.14159265));
    return vec2(mix(-0.5, 0.5, x), -0.5 + sin(x * TAU) * 0.035);
  }

  vec2 shield(float s, float part, float q, inout float alpha, inout float gold) {
    if (part < 0.6) return shieldEdge(s) * (q < 0.72 ? 1.0 : 0.82);
    if (part < 0.72) {
      gold = 1.0;
      return oval(vec2(0.0, -0.11), vec2(0.11), s);
    }
    if (part < 0.8) {
      gold = 1.0;
      return vec2((q < 0.5 ? -1.0 : 1.0) * mix(0.035, 0.07, s), mix(-0.02, 0.19, s));
    }
    float y = sin(uTime * 0.9) * 0.44;
    float width = y < 0.0 ? 0.5 : 0.5 * cos(y * 2.2);
    alpha *= 0.9;
    return vec2((s * 2.0 - 1.0) * width * 1.45, y);
  }

  vec2 browser(float s, float part, float q, inout float alpha, inout float gold) {
    if (part < 0.34) return boxEdge(vec2(0.0), vec2(0.98, 0.56), s);
    if (part < 0.42) return vec2((s * 2.0 - 1.0) * 0.98, -0.4);
    if (part < 0.46) {
      gold = 1.0;
      return oval(vec2(-0.88 + floor(q * 3.0) * 0.09, -0.48), vec2(0.022), s);
    }
    if (part < 0.64) { // headline lines
      float j = floor(q * 3.0);
      gold = j < 0.5 ? 1.0 : 0.0;
      return vec2(-0.82 + s * (j < 0.5 ? 0.72 : 0.6 - j * 0.1), -0.23 + j * 0.13);
    }
    if (part < 0.76) return boxEdge(vec2(0.47, -0.1), vec2(0.34, 0.2), s);
    float card = floor(q * 3.0); // cards light up in turn
    alpha *= 0.55 + 0.45 * step(card, mod(uTime * 1.2, 4.0));
    return boxEdge(vec2((card - 1.0) * 0.58, 0.32), vec2(0.24, 0.13), s);
  }

  vec2 paper(float s, float part, float q, inout float alpha, inout float gold) {
    if (part < 0.34) {
      vec2 p = boxEdge(vec2(0.0), vec2(0.46, 0.6), s);
      // fold the top right corner
      if (p.x - p.y > 0.88) p = mix(vec2(0.28, -0.6), vec2(0.46, -0.42), fract(s * 23.0));
      return p;
    }
    if (part < 0.66) {
      float j = floor(q * 7.0);
      float len = j < 0.5 ? 0.48 : 0.66 - step(5.5, j) * 0.28;
      float y = -0.42 + j * 0.12 + step(2.5, j) * 0.18;
      gold = j < 0.5 ? 1.0 : 0.0;
      return vec2(-0.33 + s * len, y);
    }
    if (part < 0.9) { // the signal the paper is about
      gold = 1.0;
      float x = (s * 2.0 - 1.0) * 1.05;
      float amp = 0.09 * exp(-x * x * 2.0);
      alpha *= smoothstep(1.05, 0.5, abs(x));
      return vec2(x, -0.08 + sin(x * 18.0 - uTime * 4.0) * amp + sin(x * 43.0 - uTime * 6.0) * amp * 0.4);
    }
    gold = 1.0;
    return oval(vec2(0.24, 0.43), vec2(q < 0.6 ? 0.09 : 0.045), s);
  }

  vec2 figure(float kind, out float alpha, out float gold) {
    float s = fract(aSeed.x * 57.0 + aSeed.y * 113.0);
    float part = fract(aSeed.x * 13.0);
    float q = fract(aSeed.y * 5.3);
    alpha = 0.6;
    gold = 0.0;
    if (kind < 0.5) return lake(s, part, q, alpha, gold);
    if (kind < 1.5) return drone(s, part, q, alpha, gold);
    if (kind < 2.5) return tracking(s, part, q, alpha, gold);
    if (kind < 3.5) return brainwave(s, part, q, alpha, gold);
    if (kind < 4.5) return network(s, part, q, alpha, gold);
    if (kind < 5.5) return brain(s, part, q, alpha, gold);
    if (kind < 6.5) return shield(s, part, q, alpha, gold);
    if (kind < 7.5) return browser(s, part, q, alpha, gold);
    return paper(s, part, q, alpha, gold);
  }
`;
