/*
RacerRoyale forest birch-like broadleaf. About 5 x 10 x 5 m, stands on y = 0, trunk centred on the origin.
Our design: a slim, slightly leaning cream-white trunk with a few dark bark bands, forking high into two
limbs under a tall, airy, golden-green crown of four loose clumps with gaps between them. Smooth glossy
RacerRoyale style; it lightens the forest next to the darker pines and oaks.

SUCCESS CHECKLIST
1. Silhouette: slender pale trunk bare to about 4 m, tall open crown of 4 clumps.
2. Bark reads as birch: cream-white with a few short dark bands.
3. Trunk radius about 0.22 m at 1 m height. One material. 600 to 900 tris.
*/
export const meta = { name: 'rr_birch', budget: 900, origin: 'base', scaleClass: 'building' };

export default ({ blob, box, part }) => {
  const fork = [0.15, 5.0, 0.05];
  const trunk = blob([
    { pill: [[0, -0.3, 0], fork, 0.25, 0.17] },
    { pill: [fork, [-0.7, 8.4, 0.2], 0.16, 0.08] },
    { pill: [fork, [0.9, 8.0, -0.3], 0.14, 0.07] },
    { pill: [[0, 0.3, 0], [0.45, -0.05, 0.2], 0.14, 0.07], smooth: 0.12 },
    { pill: [[0, 0.3, 0], [-0.35, -0.05, -0.3], 0.14, 0.07], smooth: 0.12 },
  ], { smooth: 0.15, tris: 200 }).cut(box(4, 2, 4).at(0, -2, 0));

  const crown = blob([
    { egg: [-0.3, 8.6, 0.1, 1.7, 1.5, 1.6] },
    { egg: [1.1, 7.6, -0.4, 1.35, 1.2, 1.3] },
    { egg: [-1.2, 6.9, 0.6, 1.25, 1.1, 1.2] },
    { egg: [0.4, 6.4, 1.0, 1.15, 1.0, 1.1] },
  ], { smooth: 0.2, tris: 560 });

  const bands = [0.7, 1.3, 2.0, 2.6, 3.2, 3.9, 4.5];
  return [
    part('trunk', trunk, {
      swatch: 'white', grad: [0.1, 0.6], smooth: 60, under: 0.4,
      paint: [{ swatch: 'iron_dark', where: (f) => bands.some((b, i) => Math.abs(f.y - b) < 0.13 && (Math.atan2(f.nz, f.nx) + 3.2 + i * 1.7) % 6.28 < 2.6) }],
    }),
    part('crown', crown, {
      swatch: 'leaf', grad: [0.0, 0.7], smooth: 80, under: 0.6,
      paint: [{ swatch: 'leaf_dark', where: (f) => f.ny < -0.6 }],
    }),
  ];
};
