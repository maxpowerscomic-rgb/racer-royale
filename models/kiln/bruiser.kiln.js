/*
The Bruiser: RacerRoyale's heavy car. An original high-riding muscle-truck racer: a long blunt bonnet with a raised
scoop and a centre stripe, round headlights either side of a deep slatted grille, a tubular bull bar, an open cockpit
under a roll cage, big flared fenders over oversized knobbly tyres on long-travel coil springs, a rear wing.
Smooth glossy toy style (not toon). Faces +Z, stands on y = 0, metres. Car's LEFT is +X.

SUCCESS CHECKLIST
1. Side view: tall and chunky; the body floats above the wheels on visible springs; bonnet longer than the tail.
2. Each wheel can rise 0.15 m and drop 0.35 m without touching bodywork (long soft suspension).
3. Paint on the body; accent on fenders, sills, bonnet stripe and scoop, rims, springs and wing. No letters or numbers.
4. Open cockpit with seat, wheel and dash visible under a steel roll cage.
5. Glowing round headlights and red tail lights.
6. Under 14,000 triangles, no ERROR lines, no shared surfaces.

CONTRACT (the game depends on these names)
wheels wheel_{front,rear}_{left,right} spin about X at the wheel centre; anchors driver_seat, gadget_front, gadget_top,
gadget_rear, exhaust (points -Z), headlight_left, headlight_right; options paint, accent.
*/
export const meta = { name: 'bruiser', budget: 14000, origin: 'base', scaleClass: 'vehicle' };

const WHEELS = ['wheel_front_left', 'wheel_front_right', 'wheel_rear_left', 'wheel_rear_right'];
const RIMS = WHEELS.map((w) => w + '_rim');
const PAINTED = ['body_shell', 'mirrors'];
const ACCENT = ['fenders', 'sills', 'bonnet_stripe', 'bonnet_scoop', 'springs', 'rear_wing', 'headlight_rings', ...RIMS];
export const options = {
  paint: { label: 'Paint', on: PAINTED, choices: ['blue', 'white', 'red', 'purple', 'green', 'orange', 'teal', 'black'], default: 'blue' },
  accent: { label: 'Accent', on: ACCENT, choices: ['yellow', 'red', 'white', 'black', 'gold', 'teal', 'orange'], default: 'yellow' },
  wing: { label: 'Rear wing', on: ['rear_wing', 'wing_struts'], choices: ['tall', 'none'], default: 'tall' },
};

const spin = (v) => Object.fromEntries(WHEELS.map((w) => [w, v]));
export const states = {
  off: { glow: { headlights: 0, taillights: 0.25 } },
  on: { glow: { headlights: 1.4, taillights: 0.8 } },
  driving: { glow: { headlights: 1.4, taillights: 0.8 }, spin: spin(2) },
  braking: { glow: { headlights: 1.4, taillights: 3 }, spin: spin(0.4) },
};

// Built at full size and scaled by K at the end (the owner asked for it just a little bigger than the Wedge).
const K = 0.9;
export default ({ box, cyl, sphere, torus, lathe, sweep, blob, hull, union, part: part0, anchor: anchor0 }, o) => {
  const part = (name, shape, opts) => part0(name, shape.scale(K), opts.joint ? { ...opts, joint: { ...opts.joint, pivot: opts.joint.pivot.map((v) => v * K) } } : opts);
  const anchor = (name, at, opts) => anchor0(name, at.map((v) => v * K), opts);
  // ---------------------------------------------------------------- dimensions
  const R = 0.54, wy = R, wx = 1.0, tw = 0.44;           // wheel radius, centre height, centre x, tyre width
  const axF = 1.5, axR = -1.45;
  const UP = 0.15, DOWN = 0.35;
  const GAP = 0.005;
  const B = (w, h, d, x, y, z) => box(w, h, d).at(x, y - h / 2, z);
  const layX = (s) => s.rot(0, 0, 90);
  const S = (f) => [f, -f];
  const CZ = -0.35;                                      // cockpit centre along Z (cab-back, long bonnet)

  // ---------------------------------------------------------------- body: one soft sculpted mass
  const items = [
    { box: [0, 0.98, 0.0, 1.8, 0.68, 4.2, 0.24] },                  // main tub, floor at 0.64
    { box: [0, 1.14, 1.15, 1.7, 0.36, 1.9, 0.2] },                  // long bonnet
    { egg: [0, 0.96, 2.02, 0.88, 0.36, 0.32] },                         // blunt rounded nose
    ...S(1).map((s) => ({ pill: [[s * 0.66, 1.2, 1.9], [s * 0.7, 1.24, 0.4], 0.18, 0.2] })),  // bonnet shoulders
    { box: [0, 1.1, -1.55, 1.74, 0.42, 1.2, 0.2] },                  // rear deck
    { egg: [0, 1.0, -2.05, 0.88, 0.34, 0.24] },                      // rounded tail
  ];
  let body0 = blob(items, { smooth: 0.18, detail: 0.034, tris: 1380 });

  const well = (z, extra) => {
    const c = (y) => layX(cyl(R + extra, 1.2, { seg: 22 }).at(0, -0.6, 0)).at(wx, y, z);
    return hull(c(wy - DOWN - 0.05), c(wy + UP)).sym('x');
  };
  const wellCut = union(well(axF, 0.07), well(axR, 0.07));
  const cockpit = cyl(1, 2, { seg: 24 }).scale(0.62, 1, 0.82).at(0, 0.82, CZ);
  const grilleSlot = B(1.0, 0.3, 0.4, 0, 0.98, 2.3);
  const lampPockets = layX(cyl(0.16, 0.4, { seg: 16 })).rot(0, 90, 0).at(0.62, 0.98, 2.2).sym('x');
  body0 = body0.cut(wellCut, cockpit, grilleSlot);

  // colour panels: slices of the one mass with a thin panel line between them
  const rStripe = (g) => B(0.5 + 2 * g, 1, 2.6 + 2 * g, 0, 1.75, 1.0);
  const rSill = (g) => B(3, 0.24 + 2 * g, 5, 0, 0.86 + g, 0);
  const stripe = body0.keep(rStripe(0));
  const sills = body0.keep(rSill(0)).cut(rStripe(GAP));
  const bodyShell = body0.cut(rStripe(GAP), rSill(GAP), lampPockets);

  // fender flares: big rounded arches over each wheel, cut by a slightly tighter well
  const flare = (z, len) => S(1).map((s) => ({ egg: [s * 0.98, 1.0, z, 0.34, 0.38, len] }));
  const fenders = blob([...flare(axF, 0.82), ...flare(axR, 0.8)], { smooth: 0.1, detail: 0.034, tris: 1100 })
    .cut(union(well(axF, 0.045), well(axR, 0.045)), B(4, 1, 6, 0, 0.66, 0), body0.add(B(1.5, 1, 4.6, 0, 1.4, 0)));

  const dark = (f) => (f.y < 0.7 && Math.abs(f.x) < 0.95) || (Math.hypot(f.x / 0.62, (f.z - CZ) / 0.82) < 1.01 && f.y < 1.25);
  const glossy = { finish: 'glossy', grad: [0.0, 0.45], smooth: 70, under: 0.3 };
  const paintC = { swatch: o.paint, ...glossy, paint: [{ swatch: 'black', where: dark }] };
  const accentC = { swatch: o.accent, ...glossy };
  const trim = { swatch: 'iron_dark', finish: 'satin', grad: [0.2, 0.6], smooth: 50 };
  const tube = { swatch: 'steel', finish: 'metal', grad: [0.05, 0.5], smooth: 50 };

  // ---------------------------------------------------------------- nose
  const grille = union(B(1.02, 0.3, 0.06, 0, 0.98, 2.1),
    ...[0.9, 0.84, 0.78].map((y) => box(0.98, 0.035, 0.05, { round: 0.015 }).at(0, y, 2.16)));
  const headlights = sphere(1, { seg: 12 }).scale(0.12, 0.12, 0.07).at(0.62, 0.98, 2.2).sym('x');
  const rings = torus(0.14, 0.035, { seg: 14, tube: 4 }).rot(90, 0, 0).at(0.62, 0.98, 2.19).sym('x');
  // headlight shells fill the pockets cut into the nose
  const lampCups = sphere(1, { seg: 10 }).scale(0.155, 0.155, 0.16).at(0.62, 0.98, 2.1).sym('x');
  const tubeX = (y, z, w) => layX(cyl(0.055, w, { seg: 8 }).at(0, -w / 2, 0)).at(0, y, z);
  const bull_bar = union(tubeX(0.66, 2.42, 1.6), tubeX(0.48, 2.42, 1.3),
    ...S(0.62).map((x) => cyl(0.055, 0.34, { seg: 8 }).at(x, 0.4, 2.42)),
    ...S(0.62).map((x) => cyl(0.05, 0.32, { seg: 8 }).rot(90, 0, 0).at(x, 0.57, 2.1)),
    ...S(0.8).map((x) => sphere(0.055, { seg: 8 }).at(x, 0.66, 2.42)));
  const rear_bumper = union(tubeX(0.7, -2.3, 1.5), ...S(0.5).map((x) => cyl(0.05, 0.3, { seg: 8 }).rot(-90, 0, 0).at(x, 0.7, -2.0)));
  const taillights = box(0.34, 0.12, 0.08).at(0.6, 0.94, -2.24).sym('x');
  const exhausts = layX(cyl(0.085, 0.36, { seg: 14 })).rot(0, 90, 0).at(0, 0.62, -2.06);
  const exhaustIn = layX(cyl(0.06, 0.05, { seg: 14 })).rot(0, 90, 0).at(0, 0.62, -2.4);

  // bonnet scoop: a raised box with a black mouth
  const scoop = box(0.56, 0.16, 0.7, { round: 0.06 }).at(0, 1.28, 1.25).cut(B(0.44, 0.1, 0.3, 0, 1.38, 1.62));
  const scoopMouth = B(0.44, 0.1, 0.02, 0, 1.38, 1.5);

  // ---------------------------------------------------------------- cockpit and roll cage
  const seat = union(
    box(0.6, 0.16, 0.52, { round: 0.06 }).at(0, 0.72, CZ - 0.15),
    box(0.62, 0.62, 0.16, { round: 0.07 }).rot(-12, 0, 0).at(0, 0.78, CZ - 0.48),
  );
  const steering = union(
    torus(0.16, 0.028, { seg: 14, tube: 5 }).rot(65, 0, 0).at(0, 1.22, CZ + 0.42),
    cyl(0.03, 0.38, { seg: 6 }).rot(-65, 0, 0).at(0, 1.22, CZ + 0.42),
  );
  const dash = box(1.0, 0.18, 0.26, { round: 0.06 }).at(0, 1.14, CZ + 0.66);
  const floor = box(1.66, 0.06, 4.0).at(0, 0.62, 0);
  const chassis = union(box(1.2, 0.16, 4.0, { round: 0.05 }).at(0, 0.48, 0),
    ...[axF, axR].map((z) => layX(cyl(0.07, 1.7, { seg: 8 }).at(0, -0.85, 0)).at(0, wy, z)));
  const rc = 0.045;
  const hoop = (z, h) => sweep([[0.68, 1.15, z], [0.6, 1.15 + h, z], [0.48, 1.15 + h + 0.1, z], [-0.48, 1.15 + h + 0.1, z], [-0.6, 1.15 + h, z], [-0.68, 1.15, z]], { profile: rc, sides: 6 });
  const cage = union(hoop(CZ - 0.55, 0.55), hoop(CZ + 0.5, 0.42),
    ...S(0.5).map((x) => sweep([[x, 1.66, CZ + 0.5], [x, 1.79, CZ - 0.55]], { profile: rc, sides: 6 })),
    ...S(0.5).map((x) => sweep([[x, 1.79, CZ - 0.55], [x * 0.9, 1.3, CZ - 1.25]], { profile: rc, sides: 6 })));
  const mirrors = union(...S(0.92).map((x) => sphere(1, { seg: 6 }).scale(0.09, 0.07, 0.06).at(x, 1.4, CZ + 0.72)),
    ...S(0.84).map((x) => cyl(0.02, 0.15, { seg: 6 }).at(x, 1.25, CZ + 0.72)));

  // rear wing
  const wingTall = o.wing !== 'none';
  const rear_wing = box(1.9, 0.07, 0.42, { round: 0.03 }).at(0, 1.7, -1.95)
    .add(...S(0.95).map((x) => box(0.05, 0.3, 0.5, { round: 0.02 }).at(x, 1.58, -1.95)));
  const struts = union(...S(0.4).map((x) => box(0.08, 0.5, 0.14, { round: 0.03 }).rot(-10, 0, 0).at(x, 1.22, -1.9)));

  // ---------------------------------------------------------------- suspension: coil springs and arms
  const coil = (x, z) => {
    const pts = [];
    for (let i = 0; i <= 26; i++) { const a = (i / 26) * 4 * Math.PI * 2; pts.push([x + Math.cos(a) * 0.09, 0.56 + (i / 26) * 0.42, z + Math.sin(a) * 0.09]); }
    return sweep(pts, { profile: 0.03, sides: 4 });
  };
  const springs = union(...S(0.66).flatMap((x) => [coil(x, axF - 0.3), coil(x, axR + 0.3)]));
  const dampers = union(...S(0.66).flatMap((x) => [cyl(0.04, 0.5, { seg: 8 }).at(x, 0.52, axF - 0.3), cyl(0.04, 0.5, { seg: 8 }).at(x, 0.52, axR + 0.3)]));
  const arms = union(...S(1).flatMap((s) => [axF, axR].map((z) => box(0.5, 0.07, 0.12).at(s * 0.58, 0.48, z))));

  // ---------------------------------------------------------------- wheels: knobbly tyre spins; rim rides on it
  const wheel = (name, sx, z) => {
    const out = (s) => (sx > 0 ? s : s.mirror('x'));
    const tyre0 = lathe([[R - 0.2, -tw / 2], [R - 0.07, -tw / 2], [R - 0.03, -tw / 2 + 0.06], [R - 0.03, tw / 2 - 0.06], [R - 0.07, tw / 2], [R - 0.2, tw / 2]], { seg: 18, closed: true });
    const lug = (y, off) => box(0.075, 0.15, 0.14).at(R - 0.045, y, 0).rot(0, off, 0);
    const lugs = union(lug(-tw / 2 + 0.03, 0).radial(12), lug(tw / 2 - 0.18, 15).radial(12));
    const tyre = layX(tyre0.add(lugs));
    const rim = layX(lathe([[0, -0.12], [R - 0.2, -0.12], [R - 0.2, 0.16], [0.3, 0.175], [0.27, 0.2], [0.14, 0.2], [0.12, 0.18], [0, 0.24]], { seg: 16 }))
      .mirror('x').at(0.012, 0, 0);
    const rad = (f) => Math.hypot(f.y - wy, f.z - z);
    return [
      part(name, out(tyre).at(sx * wx, wy, z), { swatch: 'black', finish: 'matte', grad: [0.3, 0.9], smooth: 40, under: 0.4,
        joint: { type: 'spin', pivot: [sx * wx, wy, z], axis: [1, 0, 0] } }),
      part(name + '_rim', out(rim).at(sx * wx, wy, z), { swatch: o.accent, ...glossy, rides: name,
        paint: [{ swatch: 'iron_dark', where: (f) => rad(f) < 0.13 && Math.abs(f.x) > wx + 0.18 }] }),
    ];
  };

  return [
    part('body_shell', bodyShell, paintC),
    part('bonnet_stripe', stripe, accentC),
    part('sills', sills, accentC),
    part('fenders', fenders, accentC),
    part('bonnet_scoop', scoop, accentC),
    part('scoop_mouth', scoopMouth, { swatch: 'black', finish: 'satin', grad: 'flat' }),
    part('grille', grille, trim),
    part('headlight_cups', lampCups, { swatch: 'iron_dark', finish: 'satin', grad: 'flat' }),
    part('headlight_rings', rings, accentC),
    part('headlights', headlights, { swatch: 'white', finish: 'glow', grad: 'flat', smooth: 60 }),
    part('bull_bar', bull_bar, tube),
    part('rear_bumper', rear_bumper, tube),
    part('taillights', taillights, { swatch: 'crimson', finish: 'glow', grad: 'flat', smooth: 60 }),
    part('exhaust_pipes', exhausts, { swatch: 'steel', finish: 'chrome', smooth: 50 }),
    part('exhaust_holes', exhaustIn, { swatch: 'black', finish: 'matte', grad: 'flat' }),
    part('seat', seat, { swatch: 'grey', finish: 'satin', grad: [0.2, 0.8], smooth: 50 }),
    part('steering_wheel', steering, { swatch: 'iron_dark', finish: 'satin', smooth: 50 }),
    part('dash', dash, trim),
    part('floor', floor, { swatch: 'iron_dark', grad: 'flat' }),
    part('chassis', chassis, { swatch: 'iron_dark', finish: 'satin', grad: [0.3, 0.8], smooth: 40 }),
    part('roll_cage', cage, tube),
    part('mirrors', mirrors, { swatch: o.paint, ...glossy }),
    ...(wingTall ? [part('rear_wing', rear_wing, accentC), part('wing_struts', struts, trim)] : []),
    part('springs', springs, { swatch: o.accent, finish: 'glossy', smooth: 50 }),
    part('dampers', dampers, { swatch: 'steel', finish: 'metal', smooth: 50 }),
    part('arms', arms, trim),
    ...wheel('wheel_front_left', 1, axF), ...wheel('wheel_front_right', -1, axF),
    ...wheel('wheel_rear_left', 1, axR), ...wheel('wheel_rear_right', -1, axR),
    anchor('driver_seat', [0, 0.8, CZ - 0.15]),
    anchor('gadget_front', [0, 1.3, 1.9]),
    anchor('gadget_top', [0, 1.95, CZ - 0.05]),
    anchor('gadget_rear', [0, 1.1, -2.25], { rot: [0, 180, 0] }),
    anchor('exhaust', [0, 0.62, -2.4], { rot: [0, 180, 0] }),
    anchor('headlight_left', [0.62, 0.98, 2.26]),
    anchor('headlight_right', [-0.62, 0.98, 2.26]),
  ];
};
