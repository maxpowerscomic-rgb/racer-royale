/*
RacerRoyale jungle sapling: the young tree a car snaps off. About 2.4 x 4.6 x 2.4 m. A visibly thin,
slightly kinked stem (radius ~0.09 m) with two side shoots, crowned by a small cluster of big glossy
leaves. One material, <= 300 tris.
*/
export const meta = { name: 'rr_sapling', budget: 300, origin: 'base', scaleClass: 'prop' };
export default ({ sweep, blob, part }) => {
  const stem = sweep([[0, 0, 0], [0.05, 1.4, 0.02], [-0.06, 2.8, 0.05], [0.04, 3.7, 0]], { profile: 1, sides: 5, scale: (t) => 0.1 - 0.05 * t });
  const leaves = blob([
    { egg: [0.05, 4.05, 0, 0.95, 0.42, 0.85] },
    { egg: [-0.7, 3.6, 0.35, 0.6, 0.3, 0.5] },
    { egg: [0.7, 3.55, -0.3, 0.6, 0.3, 0.55] },
    { egg: [0.2, 3.45, 0.75, 0.5, 0.26, 0.5] },
  ], { smooth: 0.18, tris: 220 });
  return [
    part('stem', stem, { swatch: 'wood_light', smooth: 50 }),
    part('leaves', leaves, { swatch: 'leaf', grad: [0.35, 1], smooth: 70, under: 0.6, paint: [{ swatch: 'leaf_dark', where: (f) => f.ny < -0.4 }] }),
  ];
};
