/*
RacerRoyale sand leviathan (desert rally event). An original armoured burrowing creature: a giant glossy
pill-bug / armadillo crossed with a mole. It bursts out of the sand, arcs 30 to 40 m over the course and dives
back in while cars race underneath. Seen from a chase camera, from below and from the side, at 20 to 150 m.

GAME CONTRACT
- Three groups of parts in one file, grouped by name prefix, laid out apart along X:
    head*    centred on x = -12  (head, head_plate, head_crest, head_collar, head_jaw, head_mouth, head_teeth, head_eyes)
    segment* centred on x =   0  (segment, segment_belly, segment_knobs)  drawn ~24 times along a curve
    tail*    centred on x = +12  (tail, tail_belly, tail_knobs, tail_fin)
- Every group's body axis runs along Z at y = 3.0, facing +Z (mouth at +Z, tail fin at -Z); the segment rests on y = 0.
- Segment: z = -1.8 .. +1.8 (3.6 m), outer radius ~3.0 (armour band 2.86 at the front rising to 3.12 at the
  overhanging back lip), placed 3.4 m apart so each band's back lip laps over the front of the next one.
- Head: z = -2.0 (collar, radius 3.45, laps over the first segment) to +5.2 (shovel lip), shovel 7.5 m wide.
- Tail: z = +1.8 (radius ~2.9, tucks under the last segment's lip) to -4.6 (paddle fin, 4 m wide).

DESIGN (original: no petal jaws, no beak flaps, no lamprey ring)
- Head: broad blunt shovel plate with an upturned leading edge, a raised crest ridge running back to the collar,
  a wide horizontal mouth under the shovel lip with a straight row of short blunt cream tusks on the lower jaw,
  three small glowing amber eye-domes on each side behind the shovel.
- Segment: one big glossy terracotta armour band over the top and sides, darker rust back lip, soft cream belly,
  one blunt dorsal hump down the spine.
- Tail: three tapering shingled bands ending in a flat horizontal paddle.

SUCCESS CHECKLIST
1. Reads as one heavy armoured burrower from below and from the side: shovel head, plated body, paddle tail.
2. Smooth candy-gloss shading, no ink outline. Colours: terracotta (copper) armour, dark rust (wood_red)
   accents and skin, cream belly and tusks, dark brown mouth, amber glow eyes only.
3. Budget: head <= 3500, segment <= 650, tail <= 1200 triangles. No ERROR lines, no shared surfaces.
*/
export const meta = { name: 'rr_ev_sandworm', budget: 7000, origin: 'base', scaleClass: 'landmark', realSize: 95 };

export const options = {
  armour: { label: 'Armour colour', on: ['head_plate', 'head_collar', 'segment', 'tail'], choices: ['terracotta', 'sunset', 'ember'], default: 'terracotta' },
};

export default ({ lathe, sphere, hull, union, box, part, blob }, o) => {
  const ARM = { terracotta: 'copper', sunset: 'orange', ember: 'crimson' }[o.armour] || 'copper';
  const RUST = 'wood_red';
  const AXIS = 3.0;
  const HX = -12, SX = 0, TX = 12;

  // A lathe profile given as [radius, z] pairs, turned into a shape whose axis runs along Z.
  const alongZ = (s) => s.rot(90, 0, 0);
  // An armour band: a shell over the top and sides (250 degrees, open underneath), front edge low,
  // back edge raised into a rounded overhanging lip so consecutive bands read as overlapping plates.
  const band = (zF, zB, rF, rB, thick = 0.42, seg = 12) => {
    const L = zF - zB, at = (t) => zF - L * t, r = (t) => rF + (rB - rF) * t;
    const prof = [
      [rF, zF],
      [r(0.12) + 0.07, at(0.12)],
      [r(0.4) + 0.12, at(0.4)],
      [r(0.7) + 0.12, at(0.7)],
      [rB + 0.14, zB + 0.3],          // the overhanging back lip
      [rB + 0.1, zB + 0.08],
      [rB - 0.02, zB],
      [rB - thick, zB],
      [rF - thick * 0.9, zF - L * 0.5],
      [rF - thick * 0.6, zF],
    ];
    return alongZ(lathe(prof, { closed: true, seg, degrees: 250 })).rot(0, 0, -35);
  };
  const lipPaint = (...zBacks) => [{ swatch: RUST, where: (f) => zBacks.some((zb) => f.z < zb + 0.36 && f.z > zb - 0.02) && Math.hypot(f.nx, f.ny) > 0.2 }];

  // ================================================================== SEGMENT (x = 0)
  // Belly core: a closed rounded barrel, sagging a little below the axis so its bottom rests on y = 0.
  const coreR = 2.78;
  const segBelly = alongZ(lathe([[2.05, -1.8], [2.5, -1.55], [2.74, -0.9], [coreR, 0], [2.74, 0.9], [2.5, 1.55], [2.05, 1.8]], { seg: 12 }))
    .warp((x, y, z) => [x, y < 0 ? y * (AXIS / coreR) : y, z]);
  const segBand = band(1.8, -1.8, 2.86, 3.0);
  // One blunt dorsal hump down the spine, rising toward the back.
  const segKnob = hull(
    sphere(0.6, { seg: 8 }).scale(1.1, 0.85, 1.2).at(0, 3.0 + 2.85, 0.55),
    sphere(0.72, { seg: 8 }).scale(1.1, 0.85, 1.2).at(0, 3.0 + 2.95, -0.65),
  );

  // ================================================================== HEAD (x = -12)
  // Shovel plate: a rounded slab, curved down to the front, drooping hard at the sides into cheek guards,
  // front edge upturned into a scoop lip.
  const crown = (z) => 6.5 - 3.1 * ((z + 1.0) / 6.0) ** 2;
  const lift = (z) => 0.8 * Math.max(0, (z - 3.7) / 1.5) ** 2;
  const droop = (x) => -0.12 * x * x;
  const plateBase = hull(
    ...[[-3.3, 4.75], [-1.6, 5.0], [0, 5.05], [1.6, 5.0], [3.3, 4.75], [3.45, 2.4], [-3.45, 2.4], [2.35, -0.4], [-2.35, -0.4], [0, -0.9]]
      .map(([x, z]) => sphere(0.45, { seg: 8 }).scale(1, 0.95, 1).at(x, 0, z)),
  ).refineTo(0.9);
  const plate = plateBase.warp((x, y, z) => [x, y + crown(z) + lift(z) + droop(x), z]);

  // Crest ridge: a blunt keel running from the middle of the shovel back over the collar, sunk into both.
  const crestPts = [[3.2, 0.36], [1.8, 0.5], [0.3, 0.62], [-1.0, 0.62], [-1.95, 0.46]];
  const crestBall = (z, r) => sphere(r, { seg: 8 }).scale(0.7, 1.15, 1).at(0, Math.max(crown(z) + lift(z), 6.2) + 0.12, z);
  const crest = union(...crestPts.slice(1).map(([z, r], i) => hull(crestBall(crestPts[i][0], crestPts[i][1]), crestBall(z, r))));

  // Skull: dark rust skin under the armour, one blob (neck, cranium, snout over the mouth, eye bosses).
  const eyeSock = [2.55, 4.2, -0.15, 0.8];
  const skull = blob([
    { egg: [0, 3.15, -0.9, 3.2, 2.85, 1.3] },
    { egg: [0, 3.6, 1.0, 2.85, 2.55, 2.2] },
    { egg: [0, 3.65, 3.05, 2.75, 1.05, 1.5] },
    { ball: eyeSock },
    { ball: [-eyeSock[0], eyeSock[1], eyeSock[2], eyeSock[3]] },
  ], { smooth: 0.6, tris: 950 });

  // Lower jaw and throat: cream, a broad rounded chin under the shovel lip.
  const ell = (rx, ry, rz, x, y, z) => sphere(1, { seg: 20 }).scale(rx, ry, rz).at(x, y, z);
  const CH = [2.9, 0.85, 1.6, 0, 1.75, 3.25];          // chin ellipsoid: radii, centre
  const jaw = hull(ell(2.95, 1.7, 1.9, 0, 1.75, -0.3), ell(...CH));

  // Tusks: a row of short blunt cream teeth following the chin's front lip; the corner pair larger and splayed.
  const lipAt = (x) => { const q = Math.sqrt(Math.max(0, 1 - (x / CH[0]) ** 2)); return [CH[5] + CH[2] * 0.6 * q, CH[4] + CH[1] * 0.8 * q]; };
  const tusk = (r, h) => lathe([[r, 0], [r, h * 0.45], [r * 0.78, h * 0.82], [r * 0.38, h], [0, h]], { seg: 6 });
  const teeth = union(
    ...[0.42, 1.2, 1.92].flatMap((x, i) => {
      const [z, y] = lipAt(x), r = 0.27 - i * 0.015;
      return [tusk(r, 0.62).at(x, y - 0.16, z), tusk(r, 0.62).at(-x, y - 0.16, z)];
    }),
    (() => { const [z, y] = lipAt(2.5); return tusk(0.34, 0.98).rot(0, 0, -15).at(2.5, y - 0.2, z).sym('x'); })(),
  );

  // Mouth interior: a wide dark slot under the shovel lip, behind the tusks, curved like the chin.
  const mouth = box(5.4, 1.2, 1.4, { round: 0.45, seg: 2 }).at(0, 2.15, 3.6).refineTo(0.9)
    .warp((x, y, z) => [x, y, z - 0.07 * x * x]);

  // Eyes: three amber domes on each eye boss, behind the shovel, looking out and forward.
  const eyeOn = (dx, dy, dz, r) => {
    const l = Math.hypot(dx, dy, dz), k = (eyeSock[3] + 0.06 - r * 0.45) / l;
    return sphere(r, { seg: 8 }).at(eyeSock[0] + dx * k, eyeSock[1] + dy * k, eyeSock[2] + dz * k);
  };
  const eyes = union(eyeOn(1, 0.42, 0.45, 0.38), eyeOn(1, -0.32, 0.6, 0.33), eyeOn(1, 0.12, -0.3, 0.29)).sym('x');

  const collar = band(-0.1, -2.0, 3.22, 3.42, 0.5);

  // ================================================================== TAIL (x = +12)
  const tailBelly = alongZ(lathe([[2.1, 1.8], [2.55, 1.3], [2.5, 0.2], [2.1, -1.2], [1.6, -2.3], [0.95, -3.0], [0.35, -3.3]], { seg: 12 }));
  const tailBands = union(
    band(1.8, -0.15, 2.86, 2.86, 0.5, 10),
    band(0.15, -1.75, 2.58, 2.4, 0.5, 9),
    band(-1.45, -2.95, 2.1, 1.8, 0.45, 8),
  );
  const tailKnob = union(
    hull(sphere(0.45, { seg: 8 }).scale(1, 0.9, 1.1).at(0, 3.0 + 2.75, 1.2), sphere(0.55, { seg: 8 }).scale(1, 0.9, 1.1).at(0, 3.0 + 2.85, 0.1)),
    hull(sphere(0.38, { seg: 8 }).scale(1, 0.9, 1.1).at(0, 3.0 + 2.45, -0.4), sphere(0.46, { seg: 8 }).scale(1, 0.9, 1.1).at(0, 3.0 + 2.5, -1.4)),
  );
  const fin = hull(
    sphere(1, { seg: 12 }).scale(1.1, 0.75, 1.0).at(0, 0, -2.6),
    ...[[0.9, -2.3], [-0.9, -2.3], [1.75, -3.3], [-1.75, -3.3], [1.55, -4.15], [-1.55, -4.15], [0.6, -4.55], [-0.6, -4.55]]
      .map(([x, z]) => sphere(0.38, { seg: 10 }).scale(1, 0.55, 1).at(x, 0, z)),
  ).refineTo(1.4).warp((x, y, z) => [x, y + 3.0 + 0.06 * x * x - 0.05 * (z + 2.3), z]);

  const G = (s, x) => s.at(x, 0, 0);
  const A = (s, x) => s.at(x, AXIS, 0);
  return [
    // head
    part('head', G(skull, HX), { swatch: RUST, grad: [0.15, 0.85], finish: 'glossy', smooth: 60 }),
    part('head_plate', G(plate, HX), { swatch: ARM, grad: [0.0, 0.7], finish: 'glossy', smooth: 50, gradAxis: 'z', paint: [{ swatch: RUST, where: (f) => f.z > 4.9 && f.ny < 0.6 }] }),
    part('head_crest', G(crest, HX), { swatch: RUST, grad: [0.1, 0.7], finish: 'glossy', smooth: 50 }),
    part('head_collar', A(collar, HX), { swatch: ARM, grad: [0.0, 0.75], finish: 'glossy', smooth: 40, paint: lipPaint(-2.0) }),
    part('head_jaw', G(jaw, HX), { swatch: 'cream', grad: [0.1, 0.9], smooth: 60 }),
    part('head_mouth', G(mouth, HX), { swatch: 'leather_dark', grad: [0.3, 1.0], smooth: 50 }),
    part('head_teeth', G(teeth, HX), { swatch: 'cream', grad: [0.0, 0.6], smooth: 45, under: 0.3 }),
    part('head_eyes', G(eyes, HX), { swatch: 'glow_gold', finish: 'glow', smooth: 60, under: 0 }),
    // segment
    part('segment', A(segBand, SX), { swatch: ARM, grad: [0.0, 0.75], finish: 'glossy', smooth: 40, paint: lipPaint(-1.8) }),
    part('segment_belly', A(segBelly, SX), { swatch: 'cream', grad: [0.1, 0.9], smooth: 50 }),
    part('segment_knobs', G(segKnob, SX), { swatch: RUST, grad: [0.1, 0.7], finish: 'glossy', smooth: 60 }),
    // tail
    part('tail', A(tailBands, TX), { swatch: ARM, grad: [0.0, 0.75], finish: 'glossy', smooth: 40, paint: lipPaint(-0.15, -1.75, -2.95) }),
    part('tail_belly', A(tailBelly, TX), { swatch: 'cream', grad: [0.1, 0.9], smooth: 50 }),
    part('tail_knobs', G(tailKnob, TX), { swatch: RUST, grad: [0.1, 0.7], finish: 'glossy', smooth: 60 }),
    part('tail_fin', G(fin, TX), { swatch: ARM, grad: [0.0, 0.7], finish: 'glossy', smooth: 75, gradAxis: 'z', paint: [{ swatch: RUST, where: (f) => f.z < -4.45 && f.ny < 0.8 }] }),
  ];
};
