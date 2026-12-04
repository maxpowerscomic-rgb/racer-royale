/*
RacerRoyale desert spire rock. A leaning wind-carved sandstone knuckle, 1.5 x 2.1 x 1.35 m, stands on y = 0.

SUCCESS CHECKLIST
1. Taller than wide, leaning, with a narrowed waist and a heavier cap: a small hoodoo, not a cone.
2. Smooth stylised shading (no ink outline): terracotta, darker band at the waist, pale cap.
3. Breaks into chunky stone pieces (breakable, material stone).
4. 300 to 900 tris, no ERROR lines.
*/
export const meta = { name: 'rr_rock_spire', budget: 900, origin: 'base', scaleClass: 'prop' };
export const breakable = { material: 'stone', pieces: 9 };

export default ({ hull, union, part }) => {
  let seed = 53;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const ring = (n, rx, rz, y, cx = 0, cz = 0, jit = 0.12) => Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2 + (rnd() - 0.5) * 0.4;
    const k = 1 + (rnd() - 0.5) * jit * 2;
    return [cx + Math.cos(a) * rx * k, y + (rnd() - 0.5) * 0.05, cz + Math.sin(a) * rz * k];
  });
  const base = hull(
    ...ring(9, 0.72, 0.64, 0.0).map(([x, , z]) => [x, 0, z]),
    ...ring(9, 0.66, 0.6, 0.45, 0.04, 0),
    ...ring(8, 0.46, 0.42, 1.0, 0.1, 0.02),
  );
  const cap = hull(
    ...ring(8, 0.44, 0.4, 0.95, 0.12, 0.02),
    ...ring(9, 0.6, 0.52, 1.45, 0.2, 0.04),
    ...ring(8, 0.5, 0.44, 1.85, 0.24, 0.05),
    ...ring(5, 0.24, 0.22, 2.08, 0.25, 0.05, 0.2),
  );
  return [
    part('spire', union(base, cap).refine(2), {
      swatch: 'copper', grad: [0.1, 0.75], smooth: 66, material: 'stone',
      paint: [
        { swatch: 'skin_tan', where: (f) => f.ny > 0.8 && f.y > 1.7 },
      ],
    }),
  ];
};
