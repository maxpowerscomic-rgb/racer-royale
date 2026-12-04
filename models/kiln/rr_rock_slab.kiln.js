/*
RacerRoyale desert slab rock. Low layered sandstone, 2.4 x 1.0 x 1.9 m, stands on y = 0.

SUCCESS CHECKLIST
1. Low and wide, unlike the boulder: two stacked rounded slabs, the upper one offset and overhanging so the side shows a strata step.
2. Smooth stylised shading (no ink outline): terracotta slabs, a darker band at the seam, pale top.
3. Breaks into chunky stone pieces (breakable, material stone).
4. 300 to 900 tris, no ERROR lines.
*/
export const meta = { name: 'rr_rock_slab', budget: 900, origin: 'base', scaleClass: 'prop' };
export const breakable = { material: 'stone', pieces: 9 };

export default ({ hull, union, part }) => {
  let seed = 29;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const ring = (n, rx, rz, y, cx = 0, cz = 0, jit = 0.1) => Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2 + (rnd() - 0.5) * 0.4;
    const k = 1 + (rnd() - 0.5) * jit * 2;
    return [cx + Math.cos(a) * rx * k, y + (rnd() - 0.5) * 0.04, cz + Math.sin(a) * rz * k];
  });
  const lower = hull(
    ...ring(10, 1.1, 0.86, 0.0).map(([x, , z]) => [x, 0, z]),
    ...ring(10, 1.18, 0.92, 0.25),
    ...ring(9, 1.02, 0.8, 0.5, 0.04, 0.02),
  );
  const upper = hull(
    ...ring(9, 0.86, 0.68, 0.46, -0.2, 0.12),
    ...ring(9, 0.9, 0.72, 0.72, -0.24, 0.14),
    ...ring(8, 0.66, 0.52, 0.98, -0.3, 0.16, 0.15),
  );
  return [
    part('slab', union(lower, upper).refine(2), {
      swatch: 'copper', grad: [0.1, 0.75], smooth: 62, material: 'stone',
      paint: [
        { swatch: 'skin_tan', where: (f) => f.ny > 0.85 && f.y > 0.85 },
      ],
    }),
  ];
};
