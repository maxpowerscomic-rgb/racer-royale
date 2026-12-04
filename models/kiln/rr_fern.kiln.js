/*
RacerRoyale forest fern. About 1.2 x 0.7 x 1.2 m, stands on y = 0.
Our design: a low clump of seven broad fronds rising from the centre and arching outward and down, each a
tapering leaf blade with a soft midrib fold, in fresh green with lighter tips. Smooth glossy style.

SUCCESS CHECKLIST
1. Reads as a fern clump from the chase camera: arching fronds radiating from one centre.
2. One material. 150 to 350 tris.
*/
export const meta = { name: 'rr_fern', budget: 350, origin: 'base', scaleClass: 'prop' };

export default ({ sweep, union, part }) => {
  const frond = (a, len, rise, w) => {
    const c = Math.cos((a * Math.PI) / 180), s = Math.sin((a * Math.PI) / 180);
    const path = [0, 0.33, 0.66, 1].map((t) => { const d = 0.07 + (len - 0.07) * t; return [c * d, 0.005 + rise * Math.sin(t * Math.PI * 0.9), s * d]; });
    // a flat blade: a thin lens-shaped profile, folded slightly along the midrib
    return sweep(path, { profile: [[0.0, -w], [0.04, 0], [0.0, w]], scale: (t) => Math.max(0.02, Math.sin(Math.min(1, t * 1.15) * Math.PI) * (1 - 0.3 * t) + 0.15 * (1 - t)) });
  };
  const fronds = union(...[0, 51, 103, 154, 206, 257, 309].map((a, i) => frond(a + (i % 2) * 9, 0.6 + 0.06 * (i % 3), 0.45 - 0.08 * (i % 2), 0.16)));
  return [part('fern', fronds, { swatch: 'leaf', grad: [0.1, 0.8], smooth: 60, under: 0.5 })];
};
