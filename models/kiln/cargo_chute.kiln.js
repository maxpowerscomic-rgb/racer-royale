/*
Cargo parachute for RacerRoyale's airdropped replacement car: a smaller round canopy of eight
orange and white gores on four heavy lines that meet at a lifting ring over the car's roof.
Same canopy construction as `parachute` (imported). Faces +Z. The origin is the lifting ring
(`origin: 'grip'`), so a game places it just above the car.

SUCCESS CHECKLIST
1. Reads as a cargo chute: a broad orange-and-white dome on four thick lines.
2. Eight gores alternating orange / white, billowing between lines, scalloped hem, crown vent.
3. Four cream lines to a dark steel ring at the origin.
4. About 1k triangles, no ERROR lines.
*/
import { canopy } from './parachute.kiln.js';
export const meta = { name: 'cargo_chute', budget: 1200, origin: 'grip', scaleClass: 'vehicle' };

export default ({ lathe, sweep, torus, union, part }) => {
  const p = { R: 2.5, H: 1.45, skirtY: 3.4, gores: 8, perGore: 4, rings: 6, thick: 0.05, bulge: 0.08, scallop: 0.22, vent: 0.22 };
  const { shell, attach, gore } = canopy({ lathe }, p);
  const ring = [0, 0.1, 0];
  const lines = union(...attach.filter((_, i) => i % 2 === 0).map((a) => sweep([a, ring], { profile: 0.04, sides: 4 })));
  return [
    part('canopy', shell, { swatch: 'white', grad: [0.0, 0.45], smooth: 25, finish: 'satin', under: 0.15, paint: [{ swatch: 'orange', where: (f) => gore(f) === 0 }] }),
    part('lines', lines, { swatch: 'cream', grad: 'flat', smooth: 60, under: 0 }),
    part('ring', torus(0.11, 0.035, { seg: 10, tube: 6 }).at(0, 0.1, 0), { swatch: 'iron_dark', grad: [0, 0.5], smooth: 46, finish: 'metal' }),
  ];
};
