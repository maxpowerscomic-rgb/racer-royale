/*
RacerRoyale fallen log. About 7.0 x 0.95 x 1.0 m, lies along X, rests on y = 0.
Our design: a long, slightly bowed and tapering trunk lying in the leaf litter, with two short branch
stubs and cleanly sawn ends that show pale wood with a ring and dark bark rim. Smooth glossy
RacerRoyale style.

SUCCESS CHECKLIST
1. Reads as a fallen, sawn tree trunk from the chase camera: long, round, lying flat along X.
2. Both cut ends show pale wood (rings) inside a dark bark rim; two branch stubs break the outline.
3. Radius about 0.45 m. One material. 250 to 450 tris.
*/
export const meta = { name: 'rr_log', budget: 450, origin: 'base', scaleClass: 'prop' };

export default ({ sweep, union, box, lathe, part }) => {
  const R = 0.46;
  const cy = 0.42;
  const prof = Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2; const k = 1 + 0.05 * Math.sin(i * 2.3); return [Math.cos(a) * R * k, Math.sin(a) * R * k]; });
  const path = [[-3.5, cy, 0], [-1.8, cy + 0.03, 0.06], [0, cy + 0.04, 0.09], [1.8, cy + 0.01, 0.05], [3.5, cy - 0.04, -0.02]];
  const trunk = sweep(path, { profile: prof, scale: (t) => 1.06 - 0.16 * t });
  const stub = (x, z, ax, az, len, r) => sweep([[x, cy + 0.25, z], [x + ax * len, cy + 0.25 + len * 0.8, z + az * len]], { profile: r, sides: 6, scale: (t) => 1 - 0.35 * t });
  const stubs = union(stub(-1.2, 0.1, 0.35, 0.45, 0.95, 0.16), stub(1.4, -0.12, -0.25, -0.55, 0.75, 0.14));
  const body = union(trunk, stubs).cut(box(9, 1, 3).at(0, -1, 0));
  // Sawn ends: a flat disc of rings standing 4 mm proud of each end face.
  const disc = (r) => lathe([[0, -0.012], [r * 0.86, -0.012], [r * 0.86, 0.012], [r * 0.8, 0.012], [r * 0.72, 0.012], [r * 0.48, 0.012], [r * 0.4, 0.012], [0, 0.012]], { seg: 8 });
  const rA = R * 1.04, rB = R * 0.9;
  const ends = union(
    disc(rA).rot(0, 0, 90).at(-3.49, cy, 0),
    disc(rB).rot(0, 0, -90).at(3.49, cy - 0.04, -0.02),
  );
  const endFace = (f) => Math.abs(f.nx) > 0.85 && Math.abs(f.x) > 3.3;
  const ring = (f) => { const d = Math.hypot(f.y - cy, f.z) / (f.x < 0 ? rA : rB); return (d > 0.4 && d < 0.48) || (d > 0.72 && d < 0.8); };
  return [
    part('ends', ends, { swatch: 'wood_light', grad: 'flat', smooth: 10, under: 0, paint: [{ swatch: 'wood', where: ring }] }),
    part('log', body, {
      swatch: 'bark', smooth: 50, under: 0.6,
      paint: [
        { swatch: 'wood_dark', where: (f) => Math.abs(f.ny) < 0.6 && !endFace(f) && Math.floor((Math.atan2(f.ny, f.nz) + Math.PI) / (Math.PI / 5)) % 2 === 0 },
      ],
    }),
  ];
};
