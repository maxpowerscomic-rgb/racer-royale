/*
RacerRoyale forest conifer, far LOD of rr_pine. About 6 x 14 x 6 m, stands on y = 0.
Three stacked soft cones and a short trunk with rr_pine's height, width and colours, for trees beyond
about 110 m where the tiers no longer read.

SUCCESS CHECKLIST
1. Same silhouette envelope as rr_pine (width 6.2 m at the base tier, 14.3 m tall).
2. Same colour key: deep green body, lighter tops, bark trunk.
3. One material. 60 to 120 tris.
*/
export const meta = { name: 'rr_pine_far', budget: 120, origin: 'base', scaleClass: 'building' };

export default ({ cyl, lathe, union, part }) => {
  // One lathe zig-zagging down the tier rims: three drooping tiers in a single surface.
  const stack = lathe([[0, 14.3], [1.35, 9.6], [0.95, 9.9], [2.35, 6.0], [1.6, 6.3], [3.1, 2.25], [0.4, 2.6]], { seg: 7 });
  return [
    part('trunk', cyl(0.38, 2.7, { r2: 0.3, seg: 5 }), { swatch: 'bark', smooth: 60 }),
    part('tiers', stack, {
      swatch: 'forest', grad: 'asset', smooth: 75, under: 0.7,
      paint: [{ swatch: 'leaf_dark', where: (f) => f.ny < -0.2 }],
    }),
  ];
};
