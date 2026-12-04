/*
RacerRoyale forest conifer. About 6 x 14 x 6 m, stands on y = 0, trunk centred on the origin.
Our design: a straight bark trunk, bare up to about 2.2 m, carrying six soft stacked tiers that droop at
their rims, each narrower than the one below, staggered in rotation and slightly off-centre so the stack
looks grown, under a rounded tip. Deep green with sunlit lighter tops, the smooth glossy RacerRoyale style.

SUCCESS CHECKLIST
1. Silhouette: a tall, clear stack of 6 rounded drooping tiers over a visible trunk (bare 0 to 2.2 m).
2. Trunk radius about 0.38 m at 1 m height (the game's collider is fitted to it).
3. One material: swatch / grad / paint only (instanced in one draw).
4. 700 to 900 tris, no ERROR lines.
*/
export const meta = { name: 'rr_pine', budget: 900, origin: 'base', scaleClass: 'building' };

export default ({ blob, lathe, union, box, part }) => {
  const trunk = blob([
    { pill: [[0, -0.3, 0], [0, 11.5, 0], 0.42, 0.12] },
    ...[20, 140, 260].map((a) => { const r = (a * Math.PI) / 180; return { pill: [[0, 0.5, 0], [Math.cos(r) * 0.75, -0.05, Math.sin(r) * 0.75], 0.2, 0.09], smooth: 0.18 }; }),
  ], { smooth: 0.2, tris: 110 }).cut(box(4, 2, 4).at(0, -2, 0));

  const tier = (y, r, h, lobes, spin, dx, dz) => {
    const skirt = lathe([[0, h], [r * 0.45, h * 0.62], [r, 0.02], [r * 0.8, -0.2], [0, 0.25]], { seg: lobes * 2 });
    return skirt.warp((x, yy, z) => {
      const rr = Math.hypot(x, z); if (rr < 1e-4) return [x, yy, z];
      const a = Math.atan2(z, x);
      const tip = 0.5 + 0.5 * Math.cos(a * lobes);
      const k = rr / r;
      const out = 1 + 0.1 * tip - 0.06 * (1 - tip);
      return [x * out, yy - 0.35 * k * k * (0.6 + 0.4 * tip), z * out];
    }).rot(0, spin, 0).at(dx, y, dz);
  };
  const T = [
    [2.3, 3.0, 2.4, 7, 0, 0.0, 0.0],
    [4.1, 2.6, 2.3, 7, 22, 0.08, -0.05],
    [5.8, 2.2, 2.2, 6, 9, -0.06, 0.06],
    [7.4, 1.8, 2.1, 6, 31, 0.05, 0.05],
    [8.9, 1.4, 2.0, 5, 14, -0.04, -0.04],
    [10.3, 0.95, 2.1, 5, 40, 0.02, 0.02],
  ];
  const tiers = union(...T.map((t) => tier(...t)));
  const tip = lathe([[0.55, 0], [0.4, 0.9], [0.18, 1.8], [0.0, 2.3]], { seg: 8 }).at(0.02, 12.0, 0.02);

  return [
    part('trunk', trunk, { swatch: 'bark', smooth: 60, under: 0.5 }),
    part('tiers', union(tiers, tip), {
      swatch: 'forest', grad: 'asset', smooth: 55, under: 0.7,
      paint: [
        { swatch: 'leaf', where: (f) => f.ny > 0.72 && f.y > 5 },
        { swatch: 'leaf_dark', where: (f) => f.ny < -0.2 },
      ],
    }),
  ];
};
