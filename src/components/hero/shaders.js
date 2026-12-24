import { figureGLSL } from "./figures";

// The portrait particles. Shape 0 is the face; 1-4 are computed from each
// particle's seed: wave, orbit ring, margin dust, planet edge.
// uFrom/uTo/uT pick the two shapes being blended; uWord gathers them into aWord.
export const vertex = /* glsl */ `
  attribute vec2 aPos;
  attribute float aV;
  attribute vec2 aSeed;
  attribute vec2 aWord; // px from screen centre
  uniform vec2 uRes, uMouse;
  uniform vec4 uRect;
  uniform vec4 uFig[4]; // per figure: centre x, centre y, half width, visibility
  uniform float uKind[4];
  uniform float uDpr, uForm, uFrom, uTo, uT, uWord, uAway, uTime, uFooter;
  varying float vAlpha, vSoft;
  varying vec3 vColor;

  const float TAU = 6.2831853;

${figureGLSL}
  // screen position, size, alpha and colour of this particle in one shape
  void shape(float id, out vec2 pos, out float size, out float alpha, out vec3 color) {
    float r1 = aSeed.x, r2 = aSeed.y;
    float r3 = fract(r1 * 91.7 + r2 * 47.3);
    float w = uRes.x, h = uRes.y;
    vec2 mid = uRes * 0.5;
    float focal = h * 1.4;
    float dim = 0.0;
    float big = pow(fract(r3 * 17.1), 24.0); // a few large soft motes

    if (id < 0.5) {
      vec2 drift = vec2(sin(uTime * 0.7 + r1 * 40.0), cos(uTime * 0.6 + r2 * 40.0));
      pos = uRect.xy + aPos * uRect.zw + drift * 0.6;
      size = 1.5 + aV * 0.7;
      alpha = smoothstep(r2 * 0.35, r2 * 0.35 + 0.65, uForm);
      color = mix(vec3(0.34, 0.22, 0.86), vec3(0.92, 0.92, 1.0), aV);
      return;
    }

    vec3 p;
    if (id < 1.5) {
      // rolling wave: strands receding into the distance
      float row = floor(r2 * 56.0) / 56.0;
      p.x = (r1 - 0.5) * w * 1.7;
      p.z = (row - 0.42) * h * 1.7;
      float swell = sin(r1 * 11.0 + uTime * 0.7 + row * 5.0) + cos(row * 9.0 - uTime * 0.5 + r1 * 4.0);
      p.y = h * 0.34 - p.z * 0.24 + swell * h * 0.045;
      color = mix(vec3(0.25, 0.45, 1.0), vec3(0.65, 0.35, 1.0), clamp(0.5 + swell * 0.35, 0.0, 1.0));
      alpha = 0.8 + 0.2 * swell;
      dim = 0.2;
    } else if (id < 2.5) {
      // tilted orbit ring with a dense core band
      float a = r1 * TAU + uTime * (0.05 + 0.03 * r3);
      float off = r3 * 2.0 - 1.0;
      float radius = w * 0.5 + off * off * off * w * 0.22;
      float x = cos(a) * radius;
      p.z = sin(a) * radius * 0.6;
      float y = p.z * 0.62 + (r2 - 0.5) * h * 0.03;
      p.x = x * 0.97 + y * 0.22;
      p.y = y * 0.97 - x * 0.22;
      color = mix(vec3(0.5, 0.25, 0.95), vec3(0.75, 0.65, 1.0), pow(1.0 - abs(off), 6.0));
      alpha = 0.55;
      dim = 0.55;
    } else if (id < 3.5) {
      // sparse dust rising in the side margins; the timeline owns the middle
      float side = step(0.5, r1) * 2.0 - 1.0;
      float band = clamp((w - 1184.0) * 0.5 + 40.0, 14.0, w * 0.14);
      float t = fract(r2 + uTime * 0.012 * (0.5 + r3));
      p.x = side * (w * 0.5 - pow(fract(r3 * 7.7), 1.6) * band);
      p.z = 0.0;
      p.y = (0.6 - t * 1.2) * h;
      color = mix(vec3(0.91, 0.71, 0.39), vec3(0.94, 0.89, 0.75), r3);
      alpha = 0.4 * step(fract(r1 * 29.0), 0.72) * smoothstep(0.0, 0.15, t) * smoothstep(1.0, 0.85, t);


      // four fifths of the particles make up the timeline figures, a group for
      // each one on screen: they stream in from the edge on that figure's side
      float group = floor(fract(r2 * 31.0) * 5.0);
      if (group < 4.0) {
        int g = int(group);
        vec4 fig = uFig[g];
        float k = smoothstep(r3 * 0.55, r3 * 0.55 + 0.45, fig.w);
        float figAlpha, gold;
        vec2 to = fig.xy + figure(uKind[g], figAlpha, gold) * fig.z;
        float edge = fig.x < mid.x ? -20.0 - fract(r1 * 7.9) * 80.0 : w + 20.0 + fract(r1 * 7.9) * 80.0;
        vec2 from = vec2(edge, fig.y + (fract(r2 * 9.7) - 0.5) * h * 0.7);
        // height settles after the sideways run starts, so the stream funnels in
        vec2 at = vec2(mix(from.x, to.x, k), mix(from.y, to.y, k * k * (3.0 - 2.0 * k)));
        at.y += sin(k * 3.14159265) * sin(r1 * 40.0 + uTime) * 26.0;
        p.xy = at - mid;
        alpha = figAlpha * smoothstep(0.0, 0.2, k);
        color = gold > 0.5 ? vec3(1.0, 0.72, 0.34) : color;
      }
    } else {
      // the lit edge of a planet rising from below
      float radius = w * 0.9;
      float span = asin(min(0.95, 0.62 * w / radius));
      float a = (fract(r1 + uTime * 0.006) - 0.5) * 2.0 * span;
      float lift = pow(r3, 5.0);
      float sink = step(0.82, r2); // a few fall inside the body
      float d = mix(lift * h * 0.2, -r3 * h * 0.16, sink);
      p.x = sin(a) * (radius + d);
      p.y = h * 0.3 + radius - cos(a) * (radius + d);
      p.z = 0.0;
      color = mix(vec3(1.0, 0.93, 0.78), vec3(0.55, 0.33, 1.0), sink > 0.5 ? 1.0 : smoothstep(0.0, 0.35, lift));
      alpha = mix(0.95 - lift * 0.7, 0.18, sink) * smoothstep(1.0, 0.55, abs(a) / span);
      dim = 0.15;
    }

    float scale = focal / max(focal + p.z, focal * 0.35);
    pos = mid + p.xy * scale + (uMouse.x < 0.0 ? vec2(0.0) : (uMouse - mid) * (scale - 1.0) * 0.08);
    size = (1.6 + r3 * 1.4 + big * 14.0) * scale;
    alpha *= mix(1.0, 0.22, big) * clamp(scale, 0.35, 1.0);
    alpha *= 1.0 - dim * (1.0 - smoothstep(w * 0.22, w * 0.46, abs(pos.x - mid.x)));
    if (id > 3.5) alpha *= 1.0 - 0.85 * smoothstep(uFooter - 50.0, uFooter + 15.0, pos.y);
  }

  void main() {
    // each particle leaves at its own moment
    float lag = fract(aSeed.x * 7.0 + aSeed.y * 3.0) * 0.45;
    float k = smoothstep(lag, lag + 0.55, uT);

    vec2 posA, posB;
    float sizeA, sizeB, alphaA, alphaB;
    vec3 colorA, colorB;
    shape(uFrom, posA, sizeA, alphaA, colorA);
    shape(uTo, posB, sizeB, alphaB, colorB);

    vec2 pos = mix(posA, posB, k);
    // swirl through a shared current mid-flight, so it pours rather than slides
    float flight = sin(k * 3.14159265);
    vec2 q = pos * 0.006;
    pos += vec2(
      sin(q.y * 1.3 + uTime * 0.5) + sin(q.y * 2.9 - uTime * 0.3 + aSeed.x * 2.0),
      cos(q.x * 1.1 - uTime * 0.4) + cos(q.x * 2.7 + uTime * 0.35 + aSeed.y * 2.0)
    ) * flight * uRes.y * 0.075;

    float alpha = mix(alphaA, alphaB, k) * (1.0 + flight * 0.35);
    float size = mix(sizeA, sizeB, k);
    vColor = mix(colorA, colorB, k);
    vSoft = uFrom < 0.5 ? k : 1.0;

    // other routes: a sparse drifting remainder
    vec2 drift = vec2(sin(uTime * 0.7 + aSeed.x * 40.0), cos(uTime * 0.6 + aSeed.y * 40.0));
    vec2 ambient = fract(aSeed * 7.31) * uRes + drift * 14.0;
    float away = smoothstep(aSeed.x * 0.4, aSeed.x * 0.4 + 0.6, uAway);
    pos = mix(pos, ambient, away);
    alpha = mix(alpha, step(fract(aSeed.x * 13.7), 0.035) * 0.45, away);
    size = mix(size, 1.8, away);

    // page change: the swarm spells where it is going
    float spell = smoothstep(lag, lag + 0.55, uWord);
    if (spell > 0.0) {
      vec2 loose = vec2(sin(aSeed.y * 30.0 + uTime), cos(aSeed.x * 30.0 - uTime));
      pos = mix(pos, uRes * 0.5 + aWord, spell) + loose * sin(spell * 3.14159265) * uRes.y * 0.09;
      alpha = mix(alpha, 0.55 * step(fract(aSeed.y * 19.0), 0.7), spell);
      size = mix(size, 1.7, spell);
      vColor = mix(vColor, mix(vec3(0.6, 0.45, 1.0), vec3(0.95, 0.95, 1.0), fract(aSeed.x * 5.3)), spell);
      vSoft = mix(vSoft, 0.3, spell);
    }

    vec2 push = pos - uMouse;
    // a soft lens, not a hole: nothing at the centre or edge moves, and each
    // particle yields by a different amount so no ring can form
    float near = max(0.0, 1.0 - length(push) / 110.0);
    pos += push * near * near * (0.2 + 1.4 * fract(aSeed.y * 13.0)) * (1.0 - away);

    vAlpha = alpha;
    gl_Position = vec4(pos.x / uRes.x * 2.0 - 1.0, 1.0 - pos.y / uRes.y * 2.0, 0.0, 1.0);
    // soft sprites need extra room for their falloff
    gl_PointSize = size * (1.0 + vSoft * 0.8) * uDpr;
  }
`;

export const fragment = /* glsl */ `
  precision mediump float;
  varying float vAlpha, vSoft;
  varying vec3 vColor;

  void main() {
    float glow = smoothstep(0.5, 0.05, length(gl_PointCoord - 0.5));
    float a = vAlpha * mix(1.0, glow, vSoft);
    if (a < 0.01) discard;
    gl_FragColor = vec4(vColor * a, a);
  }
`;

// The faint background: z (0 far, 1 near) sets size, speed and parallax.
export const fieldVertex = /* glsl */ `
  attribute vec3 aSeed;
  uniform vec2 uRes, uMouse;
  uniform float uDpr, uTime, uScroll;
  varying float vAlpha, vV;

  void main() {
    float z = aSeed.z * aSeed.z;
    vec2 pos = aSeed.xy * uRes;
    // one shared current: neighbours move together
    pos.x += uTime * (3.0 + 12.0 * z);
    pos.y += sin(pos.x * 0.004 + uTime * 0.22) * 34.0 + cos(pos.x * 0.0017 - uTime * 0.13) * 22.0 - uScroll * (0.05 + 0.3 * z);
    pos = mod(pos, uRes);

    vec2 away = pos - uMouse;
    float near = max(0.0, 1.0 - length(away) / 120.0);
    pos += away * near * near * (0.4 + z);

    vAlpha = 0.5 - z * 0.3;
    vV = fract(aSeed.x * 11.3) * 0.7;
    gl_Position = vec4(pos.x / uRes.x * 2.0 - 1.0, 1.0 - pos.y / uRes.y * 2.0, 0.0, 1.0);
    gl_PointSize = (1.2 + z * 6.0) * uDpr;
  }
`;

export const fieldFragment = /* glsl */ `
  precision mediump float;
  varying float vAlpha, vV;

  void main() {
    float a = vAlpha * smoothstep(0.5, 0.15, length(gl_PointCoord - 0.5));
    if (a < 0.01) discard;
    gl_FragColor = vec4(mix(vec3(0.45, 0.28, 0.9), vec3(0.6, 0.75, 1.0), vV) * a, a);
  }
`;
