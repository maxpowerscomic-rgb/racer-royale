/*
Personnel parachute for RacerRoyale's ejector seat: a big round canopy of alternating red and white
gores, each gore billowing out between its lines, with a vent at the crown. Twelve suspension lines
gather to a confluence and split into two risers that clip to the seat. Faces +Z. Built at real
size so it reads from a chase camera when the seat hangs 20+ m up.

SUCCESS CHECKLIST
1. Reads as a parachute from any side: a broad dome, scalloped hem, lines converging below.
2. Twelve gores alternating red / white, the colour edges on the lines, each gore bulging outward.
3. A small open vent at the crown.
4. Lines cream, risers charcoal. The origin is the midpoint of the two riser clips (`origin: 'grip'`),
   so a game places it at the seat's `chute` anchor.
5. About 1.5k triangles, no ERROR lines.
*/
export const meta = { name: 'parachute', budget: 1700, origin: 'grip', scaleClass: 'vehicle' };

export const canopyParams = { R: 2.9, H: 1.75, skirtY: 5.2, gores: 12, perGore: 3, rings: 7, thick: 0.05, bulge: 0.07, scallop: 0.2, vent: 0.26 };

/** The canopy shell and the points where its lines attach. Shared with cargo_chute. */
export function canopy({ lathe }, p) {
  const outer = [];
  // Profile from the vent to the hem: a flattened dome that turns down into a short skirt.
  for (let i = 0; i <= p.rings; i++) {
    const t = i / p.rings;
    const phi = 0.12 + t * 1.36;
    const r = Math.max(p.vent, p.R * Math.sin(phi));
    const y = p.skirtY + p.H * Math.cos(phi) - p.H * Math.cos(1.48);
    outer.push([r, y]);
  }
  const inner = outer.map(([r, y]) => [r - p.thick * 0.9, y - p.thick]).reverse();
  const seg = p.gores * p.perGore;
  const yHem = outer.at(-1)[1], yTop = outer[0][1];
  const shell = lathe([...outer, ...inner], { closed: true, seg }).warp((x, y, z) => {
    // Billow each gore outward between its lines, and lift the hem between lines (scallops).
    const th = Math.atan2(x, z);
    const s = Math.abs(Math.sin((th * p.gores) / 2));
    const k = 1 + p.bulge * s;
    const low = 1 - Math.min(1, (y - yHem) / ((yTop - yHem) * 0.35));
    return [x * k, y + p.scallop * s * Math.max(0, low), z * k];
  });
  const hemR = outer.at(-1)[0];
  const attach = [];
  for (let g = 0; g < p.gores; g++) {
    const th = (g / p.gores) * Math.PI * 2;
    attach.push([Math.sin(th) * (hemR - 0.03), yHem + 0.01, Math.cos(th) * (hemR - 0.03)]);
  }
  return { shell, attach, gore: (f) => Math.floor(((Math.atan2(f.x, f.z) + Math.PI * 2) % (Math.PI * 2)) / ((Math.PI * 2) / p.gores) + 1e-4) % 2 };
}

export default ({ lathe, sweep, union, part }) => {
  const p = canopyParams;
  const { shell, attach, gore } = canopy({ lathe }, p);
  const conf = [0, 0.85, 0];
  const lines = union(...attach.map((a) => sweep([a, conf], { profile: 0.028, sides: 4 })));
  const risers = union(
    sweep([[0, 0.92, 0], [0.24, 0, 0]], { profile: [[-0.035, -0.012], [0.035, -0.012], [0.035, 0.012], [-0.035, 0.012]] }),
    sweep([[0, 0.92, 0], [-0.24, 0, 0]], { profile: [[-0.035, -0.012], [0.035, -0.012], [0.035, 0.012], [-0.035, 0.012]] }),
  );
  return [
    part('canopy', shell, { swatch: 'white', grad: [0.0, 0.45], smooth: 25, finish: 'satin', under: 0.15, paint: [{ swatch: 'red', where: (f) => gore(f) === 0 }] }),
    part('lines', lines, { swatch: 'cream', grad: 'flat', smooth: 60, under: 0 }),
    part('risers', risers, { swatch: 'black', grad: 'flat', smooth: 30, under: 0 }),
  ];
};
