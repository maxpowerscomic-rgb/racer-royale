/*
RacerRoyale forest birch, far LOD of rr_birch. About 4.6 x 10 x 3.8 m, stands on y = 0.
One soft crown mass on a slim pale trunk with rr_birch's size and colours, for trees beyond about 110 m.

SUCCESS CHECKLIST
1. Same envelope as rr_birch: crown from about 5.4 m to 10.1 m, slim white trunk below.
2. Same colour key. One material. 60 to 120 tris.
*/
export const meta = { name: 'rr_birch_far', budget: 120, origin: 'base', scaleClass: 'building' };

export default ({ cyl, blob, part }) => {
  const crown = blob([
    { egg: [-0.3, 8.6, 0.1, 1.7, 1.5, 1.6] },
    { egg: [1.0, 7.5, -0.4, 1.35, 1.2, 1.3] },
    { egg: [-1.1, 6.9, 0.6, 1.25, 1.1, 1.2] },
    { egg: [0.4, 6.5, 0.9, 1.15, 1.0, 1.1] },
  ], { smooth: 0.4, tris: 90 });
  return [
    part('trunk', cyl(0.24, 6.4, { r2: 0.15, seg: 5 }), { swatch: 'white', grad: [0.1, 0.6], smooth: 60 }),
    part('crown', crown, {
      swatch: 'leaf', grad: [0.0, 0.7], smooth: 80, under: 0.6,
      paint: [{ swatch: 'leaf_dark', where: (f) => f.ny < -0.6 }],
    }),
  ];
};
