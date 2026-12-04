/*
RacerRoyale stampede bison (bison stampede race event). An original, chunky, toy-like bison: a massive shaggy
front (huge rounded hump and shoulders, short neck, low heavy head), slim hindquarters, short tufted tail and
two short curved horns. About 3.0 m nose to tail, 1.9 m to the top of the hump, 1.1 m wide. Stands on y = 0,
faces +Z.

GAME CONTRACT
- Parts: body (one blob: torso, hump, neck, head, muzzle, ears, mane, tail), horns (both, one part), eyes,
  leg_fl, leg_fr, leg_hl, leg_hr (left is +X). Each leg is its own blob ending in a dark hoof at y = 0 and carries
  a hinge joint about X at its shoulder / hip, so the game can swing it for a procedural gallop. Leg tops are sunk
  about 0.2 m into the body so no gap opens at +-35 degrees. Left and right legs are exact mirror copies.
- All parts use the default 'standard' finish so they share one atlas material (merged into one instanced mesh).

SUCCESS CHECKLIST
1. Reads instantly as a big shaggy bison from behind and from the side: hump far higher than the rump, head low.
2. Smooth stylised shading (no ink outline), 4 colours: chocolate body, sandy mane, near-black muzzle and
   hooves, bone horns.
3. Legs read as animal legs (thick upper, slim lower, chunky hoof), not cylinders; no seams or floating parts.
4. Budget 2000 tris: body <= 1400, horns <= 150, each leg <= 110.
*/
export const meta = { name: 'rr_ev_bison', budget: 2000, origin: 'base', scaleClass: 'person' };

export default ({ blob, sweep, sphere, union, part }) => {
  // ---- body: one blob ----
  const mirrorItem = (it) => {
    const o = { ...it };
    for (const k of ['ball', 'egg', 'box']) if (it[k]) { o[k] = [...it[k]]; o[k][0] = -o[k][0]; }
    if (it.pill) o.pill = [[-it.pill[0][0], it.pill[0][1], it.pill[0][2]], [-it.pill[1][0], it.pill[1][1], it.pill[1][2]], it.pill[2], it.pill[3]];
    return o;
  };
  const both = (items) => items.flatMap((it) => [it, mirrorItem(it)]);

  const body = blob([
    // hindquarters: slim, lower rump
    { egg: [0, 1.02, -0.82, 0.30, 0.32, 0.42] },
    // hams: the hips bulge a little so the hind legs grow out of them
    ...both([{ egg: [0.15, 0.94, -0.84, 0.18, 0.26, 0.28], smooth: 0.1 }]),
    // barrel / belly, widening toward the front
    { egg: [0, 1.02, -0.20, 0.38, 0.38, 0.55] },
    // shoulder and chest mass
    { egg: [0, 1.13, 0.42, 0.52, 0.55, 0.52] },
    // the hump: tall, rounded, just behind the withers
    { egg: [0, 1.52, 0.22, 0.37, 0.38, 0.50] },
    // short neck dropping forward and down into the head
    { egg: [0, 1.05, 0.88, 0.36, 0.40, 0.30] },
    // big shaggy forehead / poll
    { egg: [0, 0.98, 1.10, 0.30, 0.30, 0.27] },
    // face and muzzle, low and blunt
    { egg: [0, 0.77, 1.26, 0.21, 0.22, 0.22] },
    { egg: [0, 0.69, 1.38, 0.17, 0.14, 0.14], smooth: 0.06 },
    // beard hanging under the jaw
    { pill: [[0, 0.62, 1.14], [0, 0.42, 1.2], 0.13, 0.05], smooth: 0.07 },
    // mane lumps: shaggy shoulders that bulge out over the front legs
    ...both([
      { egg: [0.30, 0.95, 0.55, 0.25, 0.36, 0.30], smooth: 0.1 },
      // shaggy tufts: lumps that break the outline of the hump and shoulders
      { ball: [0.33, 1.30, 0.50, 0.21], smooth: 0.05 },
      { ball: [0.26, 1.58, 0.36, 0.2], smooth: 0.05 },
      { ball: [0.37, 1.02, 0.78, 0.18], smooth: 0.05 },
      { ball: [0.22, 1.30, 0.92, 0.2], smooth: 0.05 },
      { ball: [0.14, 1.76, 0.12, 0.17], smooth: 0.05 },
      // ears, small, sideways under the horns
      { pill: [[0.24, 1.01, 1.04], [0.38, 0.97, 0.98], 0.05, 0.03], smooth: 0.03 },
    ]),
    // tail: short, hangs from the top of the rump, ends in a tuft
    { pill: [[0, 1.24, -1.14], [0, 0.94, -1.33], 0.055, 0.04], smooth: 0.05 },
    { egg: [0, 0.84, -1.36, 0.075, 0.12, 0.075], smooth: 0.04 },
  ], { smooth: 0.12, tris: 1400 });

  // mane line runs from behind the hump down and forward to the chest; muzzle is dark
  const isMane = (f) => f.z > 0.05 + (1.6 - f.y) * 0.32 && f.y > 0.8 && !(f.z > 1.12 && f.y < 1.0);
  const isNose = (f) => f.z > 1.45 && f.y < 0.8;

  // ---- horns: short, curving out then up and forward ----
  const horn = sweep([[0.2, 1.1, 1.08], [0.35, 1.14, 1.08], [0.44, 1.24, 1.12], [0.45, 1.37, 1.19]],
    { profile: 0.085, sides: 6, scale: (t) => 1 - 0.85 * t });
  const horns = union(horn, horn.mirror('x'));

  // ---- eyes ----
  const eyes = sphere(0.045, { seg: 6 }).at(0.19, 0.9, 1.3).sym('x');

  // ---- legs ----
  // front leg: thick shaggy forearm, slim cannon, chunky hoof with a flat sole on y = 0
  const FX = 0.28, FZ = 0.55, FTOP = 0.80;
  const frontLeg = (x) => blob([
    { pill: [[x, FTOP, FZ], [x, 0.40, FZ + 0.02], 0.18, 0.12] },
    { pill: [[x, 0.40, FZ + 0.02], [x, 0.14, FZ + 0.03], 0.095, 0.085], smooth: 0.05 },
    { box: [x, 0.065, FZ + 0.05, 0.19, 0.13, 0.22, 0.045], smooth: 0.04 },
  ], { smooth: 0.06, tris: 110 });
  // hind leg: thigh tucked in the rump, a hock set back, slim cannon, hoof
  const HX = 0.22, HZ = -0.82, HTOP = 0.90;
  const hindLeg = (x) => blob([
    { pill: [[x, HTOP, HZ], [x, 0.44, HZ - 0.08], 0.19, 0.105] },
    { pill: [[x, 0.44, HZ - 0.08], [x, 0.14, HZ - 0.03], 0.085, 0.08], smooth: 0.05 },
    { box: [x, 0.065, HZ, 0.18, 0.13, 0.2, 0.045], smooth: 0.04 },
  ], { smooth: 0.06, tris: 110 });

  // seat each hoof sole exactly on y = 0 (the blob melt rounds the sole up by a few mm)
  const ground = (sh) => sh.at(0, -sh.bounds().min[1], 0);
  const hoof = { swatch: 'black', where: (f) => f.y < 0.15 };
  const frontPaint = [hoof];
  const legOpts = (pivot, paint) => ({
    swatch: 'leather_dark', grad: [0.15, 0.85], smooth: 80, paint,
    joint: { type: 'hinge', pivot, axis: [1, 0, 0], range: [-40, 40] },
  });

  return [
    part('body', body, {
      swatch: 'leather_dark', grad: [0.1, 0.85], smooth: 85,
      paint: [{ swatch: 'rope', where: isMane }, { swatch: 'black', where: isNose }],
    }),
    part('horns', horns, { swatch: 'bone', grad: [0.2, 0.9], smooth: 50, under: 0.3 }),
    part('eyes', eyes, { swatch: 'black', grad: [0.3, 0.9], smooth: 46 }),
    part('leg_fl', ground(frontLeg(FX)), legOpts([FX, FTOP, FZ], frontPaint)),
    part('leg_fr', ground(frontLeg(FX)).mirror('x'), legOpts([-FX, FTOP, FZ], frontPaint)),
    part('leg_hl', ground(hindLeg(HX)), legOpts([HX, HTOP, HZ], [hoof])),
    part('leg_hr', ground(hindLeg(HX)).mirror('x'), legOpts([-HX, HTOP, HZ], [hoof])),
  ];
};
