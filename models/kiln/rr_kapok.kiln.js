/*
RacerRoyale jungle emergent (kapok-like giant). About 15 x 20 x 15 m, stands on y = 0, trunk centred.
Our design: a pale straight trunk (radius ~1.0 m at 1.5 m) flaring into five low plank buttresses, bare
to about 12 m, three thick limbs fanning into a broad flat-topped umbrella crown of six soft clumps.
SUCCESS: a clear "giant umbrella" silhouette, buttresses under 2.5 m tall, one material, <= 1400 tris.
*/
export const meta = { name: 'rr_kapok', budget: 1400, origin: 'base', scaleClass: 'building' };

export default ({ blob, box, part }) => {
  const rad = (d) => (d * Math.PI) / 180;
  const at = (r, y, a) => [r * Math.cos(rad(a)), y, r * Math.sin(rad(a))];
  const items = [{ pill: [[0, -0.4, 0], [0, 13.2, 0], 1.05, 0.62] }];
  // Plank buttresses: thin tall fins from the trunk out to the ground.
  [10, 82, 150, 228, 300].forEach((a, i) => {
    const reach = 2.5 + (i % 2) * 0.4;
    items.push({ pill: [at(0.6, 2.4, a), at(reach, -0.1, a), 0.28, 0.12], smooth: 0.35 });
    items.push({ pill: [at(0.6, 1.2, a), at(reach * 0.8, 0.2, a), 0.3, 0.14], smooth: 0.35 });
  });
  // Limbs into the crown.
  [[-3.2, 15.6, 1.0], [3.0, 15.4, 0.8], [0.4, 15.9, -3.1]].forEach((p) => items.push({ pill: [[0, 12.6, 0], p, 0.5, 0.26], smooth: 0.4 }));
  const trunk = blob(items, { smooth: 0.45, tris: 380 }).cut(box(12, 2, 12).at(0, -2, 0));

  const crown = blob([
    { egg: [0, 17.6, 0, 4.4, 1.7, 4.4] },
    { egg: [-4.2, 16.6, 1.6, 3.0, 1.45, 2.8] },
    { egg: [4.0, 16.8, 1.2, 3.0, 1.5, 2.8] },
    { egg: [0.8, 16.5, -4.2, 3.0, 1.45, 2.9] },
    { egg: [-1.6, 16.9, 4.0, 2.9, 1.4, 2.8] },
    { egg: [3.0, 16.4, -2.8, 2.5, 1.3, 2.4] },
    { egg: [-3.4, 16.3, -2.6, 2.5, 1.3, 2.4] },
  ], { smooth: 0.5, tris: 940 });

  return [
    part('trunk', trunk, { swatch: 'stone_light', grad: [0.35, 0.9], smooth: 60, under: 0.55 }),
    part('crown', crown, {
      swatch: 'leaf', grad: [0.3, 1.0], smooth: 80, under: 0.55,
      paint: [{ swatch: 'leaf_dark', where: (f) => f.ny < -0.45 }],
    }),
  ];
};
