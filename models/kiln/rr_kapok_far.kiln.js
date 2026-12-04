/* Far LOD of rr_kapok: same envelope and colours, ~140 tris. */
export const meta = { name: 'rr_kapok_far', budget: 160, origin: 'base', scaleClass: 'building' };
export default ({ cyl, blob, part }) => {
  const crown = blob([
    { egg: [0, 17.4, 0, 4.6, 1.8, 4.6] },
    { egg: [-4.0, 16.6, 1.4, 3.0, 1.5, 2.8] },
    { egg: [4.0, 16.7, 1.0, 3.0, 1.5, 2.8] },
    { egg: [0.6, 16.5, -4.0, 3.0, 1.5, 2.9] },
    { egg: [-1.4, 16.8, 3.9, 2.9, 1.4, 2.8] },
  ], { smooth: 0.6, tris: 110 });
  return [
    part('trunk', cyl(1.25, 15.5, { r2: 0.55, seg: 6 }), { swatch: 'stone_light', grad: [0.35, 0.9], smooth: 60 }),
    part('crown', crown, { swatch: 'leaf', grad: [0.3, 1.0], smooth: 80, under: 0.55, paint: [{ swatch: 'leaf_dark', where: (f) => f.ny < -0.45 }] }),
  ];
};
