/*
RacerRoyale jungle mid-canopy tree (rr_oak's form, jungle palette, hanging vines). About 8 x 11 x 8 m, stands on y = 0, trunk centred on the origin.
Our design: a stout trunk with three root flares, clear to about 3 m, forking into three limbs that vanish
into a round, lumpy crown of five soft clumps (a big top clump and four shoulder clumps), sunlit
yellow-green on top with cooler, darker undersides. Smooth glossy RacerRoyale style.

SUCCESS CHECKLIST
1. Silhouette: about 60% crown, a clear lumpy outline of 5 clumps, trunk visible and bare 0 to 3 m.
2. Trunk is ONE blob (roots and limbs melt into it); radius about 0.45 m at 1 m height.
3. One material: swatch / grad / paint only (instanced in one draw).
4. 800 to 1100 tris, no ERROR lines.
*/
export const meta = { name: 'rr_jtree', budget: 1250, origin: 'base', scaleClass: 'building' };

export default ({ blob, box, sweep, part }) => {
  const rad = (d) => (d * Math.PI) / 180;
  const polar = (d, y, a) => [d * Math.cos(rad(a)), y, d * Math.sin(rad(a))];
  const fork = [0.05, 3.6, 0.0];
  const items = [{ pill: [[0, -0.3, 0], fork, 0.5, 0.38] }];
  [30, 150, 270].forEach((a) => items.push({ pill: [[0, 0.7, 0], polar(1.0, -0.05, a), 0.26, 0.12], smooth: 0.25 }));
  [[-1.6, 6.0, 0.4], [1.5, 5.9, 0.4], [0.3, 6.3, -1.5]].forEach((p) => items.push({ pill: [fork, p, 0.3, 0.16] }));
  const trunk = blob(items, { smooth: 0.3, tris: 200 }).cut(box(6, 2, 6).at(0, -2, 0));

  const crown = blob([
    { egg: [0.0, 8.3, 0.0, 2.9, 2.3, 2.9] },
    { egg: [-2.3, 6.5, 0.8, 2.0, 1.65, 2.0] },
    { egg: [2.2, 6.7, 0.5, 2.0, 1.7, 1.9] },
    { egg: [0.4, 6.4, -2.3, 2.0, 1.65, 2.0] },
    { egg: [0.1, 6.8, 2.3, 1.9, 1.6, 1.9] },
  ], { smooth: 0.35, tris: 820 });

  const vines = [[-2.3, 5.4, 0.9], [2.1, 5.6, 0.6], [0.4, 5.3, -2.3], [0.2, 5.6, 2.3], [-1.2, 5.5, -1.6]].map(([x, y, z], i) =>
    sweep([[x, y + 0.6, z], [x * 1.05, y - 1.2, z * 1.05], [x * 1.08, y - 2.6 - (i % 2), z * 1.08]], { profile: 1, sides: 4, scale: (t) => 0.06 - 0.03 * t }));
  return [
    ...vines.map((v, i) => part(`vine_${i}`, v, { swatch: 'moss', smooth: 40 })),
    part('trunk', trunk, { swatch: 'bark', smooth: 60, under: 0.5 }),
    part('crown', crown, {
      swatch: 'forest', grad: [0.35, 1.0], smooth: 80, under: 0.6,
      paint: [{ swatch: 'leaf_dark', where: (f) => f.ny < -0.55 }],
    }),
  ];
};
