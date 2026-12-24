/**
 * Which shape the particles should be in, from the section tops (px from the
 * viewport top, in page order). 0 = portrait, 1 = first section's shape, and
 * the fraction is the morph in between. A section takes over while its top
 * travels from 95% down to 45% down the viewport.
 */
export function stageAt(tops, vh) {
  return tops.reduce(
    (stage, top) => stage + Math.min(1, Math.max(0, (vh * 0.95 - top) / (vh * 0.5))),
    0
  );
}
