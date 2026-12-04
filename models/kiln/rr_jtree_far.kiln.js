/*
RacerRoyale forest broadleaf, far LOD of rr_oak. About 8.4 x 10.6 x 8.4 m, stands on y = 0.
One soft lumpy crown mass over a plain tapered trunk, with rr_oak's size and colours, for trees beyond
about 110 m.

SUCCESS CHECKLIST
1. Same envelope as rr_oak: crown 8.4 m across from about 4.6 m to 10.6 m, trunk below.
2. Same colour key: sunlit yellow-green crown, darker underside, bark trunk.
3. One material. 80 to 150 tris.
*/
export const meta = { name: 'rr_jtree_far', budget: 150, origin: 'base', scaleClass: 'building' };

export default ({ cyl, blob, part }) => {
  const crown = blob([
    { egg: [0.0, 8.3, 0.0, 2.9, 2.3, 2.9] },
    { egg: [-2.2, 6.6, 0.6, 2.0, 1.65, 2.0] },
    { egg: [2.1, 6.7, 0.4, 2.0, 1.7, 1.9] },
    { egg: [0.3, 6.5, -2.2, 2.0, 1.65, 2.0] },
    { egg: [0.1, 6.8, 2.2, 1.9, 1.6, 1.9] },
  ], { smooth: 0.5, tris: 110 });
  return [
    part('trunk', cyl(0.48, 5.6, { r2: 0.3, seg: 5 }), { swatch: 'bark', smooth: 60 }),
    part('crown', crown, {
      swatch: 'forest', grad: [0.35, 1.0], smooth: 80, under: 0.6,
      paint: [{ swatch: 'leaf_dark', where: (f) => f.ny < -0.55 }],
    }),
  ];
};
