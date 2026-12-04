/*
RacerRoyale jungle palm. About 8 x 9 x 8 m, stands on y = 0. Our design: a gently curved ringed trunk
(radius ~0.28 m at 1 m) topped by nine drooping fronds, each a folded tapering blade with a notched
edge, over a cluster of nuts. One material, <= 900 tris.
*/
export const meta = { name: 'rr_palm', budget: 900, origin: 'base', scaleClass: 'building' };

export default ({ sweep, blob, sphere, union, box, part }) => {
  const H = 8.4;
  const lean = (t) => [0.9 * t * t, H * t, 0.15 * t];
  const path = []; for (let i = 0; i <= 10; i++) path.push(lean(i / 10));
  const trunk = sweep(path, { profile: 1, sides: 7, scale: (t) => 0.32 - 0.12 * t + 0.035 * Math.cos(t * 60) }).add(
    blob([{ pill: [[0, -0.3, 0], [0, 0.9, 0], 0.5, 0.3] }], { smooth: 0.2, tris: 60 })).cut(box(3, 2, 3).at(0, -2, 0));
  const top = lean(1);
  const fronds = [];
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + (i % 2) * 0.2;
    const L = 3.8 + (i % 3) * 0.5;
    const pts = [];
    for (let k = 0; k <= 5; k++) {
      const t = k / 5;
      const r = 0.25 + L * t;
      pts.push([top[0] + Math.cos(a) * r, top[1] + 0.3 + 1.2 * t - 2.6 * t * t, top[2] + Math.sin(a) * r]);
    }
    // A shallow V blade: wide in the middle, pointed at the tip, notched by the scale ripple.
    fronds.push(sweep(pts, { profile: [[0.18, -1], [0.02, 0], [0.18, 1], [-0.08, 0]], scale: (t) => { const w = Math.sin(Math.PI * Math.min(1, t * 1.15)) * (0.62 + 0.12 * Math.cos(t * 25)); return [Math.max(0.15, w), w * 1.1]; } }));
  }
  const nuts = union(...[0, 120, 240].map((d) => sphere(0.22, { seg: 6 }).at(top[0] + 0.3 * Math.cos(d * Math.PI / 180), top[1] - 0.25, top[2] + 0.3 * Math.sin(d * Math.PI / 180))));
  return [
    part('trunk', trunk, { swatch: 'wood', grad: [0.3, 0.9], smooth: 50, under: 0.6 }),
    ...fronds.map((f, i) => part(`frond_${i}`, f, { swatch: 'leaf', grad: 'part', smooth: 40, under: 0.5, paint: [{ swatch: 'leaf_dark', where: (q) => q.ny < -0.3 }] })),
    part('nuts', nuts, { swatch: 'wood_dark', smooth: 60 }),
  ];
};
