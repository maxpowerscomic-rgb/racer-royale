/*
The Wedge: RacerRoyale's hero car. A retro-futurist single-seat wedge with a bubble dome, a glowing light bar in a
dark slot across the nose, an exposed jet turbine on the rear deck, shrouded rear wheels, side scoops and disc wheels.
Smooth glossy toy style (not toon). Faces +Z, stands on y = 0, metres. Car's LEFT is +X.

SUCCESS CHECKLIST
1. Side view: low doorstop wedge, nose low, rising to bulging front fenders, dome in the middle, turbine on the deck.
2. Oversized wheels in real wells: each wheel can rise 0.12 m and drop 0.3 m without touching bodywork.
3. Gloss white body; red front corners, rear haunches, wheel rings and turbine band; no letters or numbers.
   Travel was verified by intersecting the tyre with the bodywork at -0.3, 0 and +0.12 m: no contact.
4. Clear glass dome over a visible seat, steering wheel and dash.
5. Wide cyan-white light bar in a dark slot across the nose; red tail bars; turbine nozzle glows when driving.
6. Under 10,000 triangles, no ERROR lines, no shared surfaces.

CONTRACT (the game depends on these names)
wheels wheel_{front,rear}_{left,right} spin about X at the wheel centre; anchors driver_seat, gadget_front, gadget_top,
gadget_rear, exhaust (points -Z), headlight_left, headlight_right; options paint, accent, roof (dome | open | hardtop).
*/
export const meta = { name: 'wedge', budget: 10000, origin: 'base', scaleClass: 'vehicle' };

const WHEELS = ['wheel_front_left', 'wheel_front_right', 'wheel_rear_left', 'wheel_rear_right'];
const DISCS = WHEELS.map((w) => w + '_disc');
const PAINTED = ['body_shell', 'hood', ...DISCS];
const ACCENT = ['fenders_front', 'haunches', 'turbine_band', ...DISCS];
export const options = {
  paint: { label: 'Paint', on: PAINTED, choices: ['white', 'red', 'blue', 'purple', 'green', 'yellow', 'orange', 'teal'], default: 'white' },
  accent: { label: 'Accent', on: ACCENT, choices: ['red', 'white', 'black', 'navy', 'gold', 'teal', 'yellow'], default: 'red' },
  roof: { label: 'Roof', on: ['canopy', 'canopy_frame'], choices: ['dome', 'open', 'hardtop'], default: 'dome' },
  // RacerRoyale F-295: body shapes and the rear turbine, so rival Wedges differ. Defaults are the original Wedge.
  nose: { label: 'Nose', on: ['body_shell', 'nose_blade'], choices: ['round', 'blade', 'snub'], default: 'round' },
  tail: { label: 'Tail', on: ['body_shell', 'tail_fins'], choices: ['round', 'fins', 'kamm'], default: 'round' },
  pods: { label: 'Side pods', on: ['side_scoops', 'side_pods'], choices: ['scoops', 'pods'], default: 'scoops' },
  turbine: { label: 'Turbine', on: ['turbine', 'turbine_band', 'turbine_mount', 'turbine_core'],
    choices: ['centre_high', 'centre_low', 'twin', 'offset_left', 'offset_right', 'roof', 'under_tail', 'behind_cockpit'], default: 'centre_high' },
  turbine_size: { label: 'Turbine size', on: ['turbine', 'turbine_band', 'turbine_mount', 'turbine_core'], choices: ['medium', 'small', 'large'], default: 'medium' },
};

// F-295: where each turbine placement puts its engines: x of each, centre height, intake face z, and a scale.
const PLACES = {
  centre_high: { xs: [0], y: 1.07, z: -0.9, k: 1 },
  centre_low: { xs: [0], y: 0.98, z: -1.0, k: 1 },
  twin: { xs: [0.4, -0.4], y: 1.14, z: -0.9, k: 0.8 },
  offset_left: { xs: [0.42], y: 1.14, z: -0.9, k: 0.95 },
  offset_right: { xs: [-0.42], y: 1.14, z: -0.9, k: 0.95 },
  roof: { xs: [0], y: 1.5, z: -0.25, k: 0.85 },
  under_tail: { xs: [0], y: 0.52, z: -1.85, k: 0.85 },
  behind_cockpit: { xs: [0], y: 1.16, z: -0.62, k: 0.85 },
};
const SIZES = { small: 0.8, medium: 1, large: 1.35 };

const spin = (v) => Object.fromEntries(WHEELS.map((w) => [w, v]));
export const states = {
  off: { glow: { light_bar: 0, taillights: 0.25, turbine_core: 0 } },
  on: { glow: { light_bar: 1.6, taillights: 0.8, turbine_core: 0.4 } },
  driving: { glow: { light_bar: 1.6, taillights: 0.8, turbine_core: 1.4 }, spin: spin(2.4) },
  braking: { glow: { light_bar: 1.6, taillights: 3, turbine_core: 0.6 }, spin: spin(0.5) },
};

export default ({ box, cyl, cone, sphere, capsule, torus, lathe, extrude, slab, blob, hull, union, part, anchor }, o) => {
  // ---------------------------------------------------------------- dimensions
  const R = 0.45, wy = R, wxF = 0.85, wxR = 0.83, tw = 0.36;          // wheel radius, centre height, centre x, tyre width
  const axF = 1.5, axR = -1.55;                          // axle positions along Z: short overhangs
  const UP = 0.12, DOWN = 0.3;                           // suspension travel the wells must allow
  const GAP = 0.005;                                     // panel line between colour panels
  const B = (w, h, d, x, y, z) => box(w, h, d).at(x, y - h / 2, z);       // a plain box placed by its centre
  const layX = (s) => s.rot(0, 0, 90);                                    // a Y cylinder laid along X (+Y -> -X)
  const S = (f) => [f, -f];
  const CZ = 0.08;                                       // cockpit centre along Z (cab-forward)
  const PL = PLACES[o.turbine] || PLACES.centre_high;
  const TK = PL.k * (SIZES[o.turbine_size] || 1);        // turbine scale for this placement and size
  const TY = PL.y, TZ = PL.z, TL = 1.15, TR = 0.26;     // turbine: centre height, intake face, length, radius

  // ---------------------------------------------------------------- body: one soft sculpted mass
  const items = [
    { box: [0, 0.49, -0.02, 1.74, 0.46, 4.34, 0.2] },               // lower tub, floor at 0.22
    { egg: [0, 0.41, 1.86, 0.84, 0.15, 0.44] },                     // low rounded nose
    { box: [0, 0.56, 1.15, 1.3, 0.24, 1.4, 0.12] },                 // hood, filling between the fenders
    { pill: [[0, 0.5, 1.8], [0, 0.71, 0.9], 0.13, 0.22] },           // hood rising in one convex curve to the cockpit
    ...S(1).map((s) => ({ egg: [s * 0.78, 0.72, axF, 0.3, 0.42, 0.66] })),         // front fender crowns
    ...S(1).map((s) => ({ pill: [[s * 0.72, 0.4, 2.08], [s * 0.75, 0.62, 1.6], 0.14, 0.28] })),   // fender sweeping down to the nose corner
    ...S(1).map((s) => ({ pill: [[s * 0.76, 0.66, 0.75], [s * 0.77, 0.8, -0.95], 0.22, 0.27] })), // shoulder rising from door to haunch
    { box: [0, 0.6, 0, 1.86, 0.52, 1.9, 0.22] },                    // cockpit sides
    ...S(1).map((s) => ({ egg: [s * 0.74, 0.82, axR - 0.05, 0.33, 0.44, 0.7] })),           // tall rear haunches
    { box: [0, 0.75, -1.45, 1.5, 0.5, 1.5, 0.22] },                  // rear deck, rising toward the tail between the haunches
    { egg: [0, 0.66, -1.95, 0.95, 0.34, 0.33] },                    // rounded tail
    // nacelle grooves the turbines stand in
    ...PL.xs.map((x) => ({ pill: [[x, TY, TZ + 0.15 * TK], [x, TY, TZ - TL * TK - 0.1], 0.31 * TK, 0.31 * TK], cut: true, smooth: 0.1 })),
    // F-295 nose and tail shapes
    ...(o.nose === 'blade' ? [{ pill: [[0, 0.38, 2.55], [0, 0.5, 1.6], 0.06, 0.3] }] : []),
    ...(o.tail === 'fins' ? S(1).map((s) => ({ pill: [[s * 0.7, 0.85, -2.2], [s * 0.72, 0.9, -1.3], 0.12, 0.2] })) : []),
  ];
  let body0 = blob(items, { smooth: 0.22, detail: 0.024, tris: 1850 });

  // wheel wells: a stadium covering the whole travel, a little larger than the tyre
  const well = (z, x0, x1, extra) => {
    const c = (y) => layX(cyl(R + extra, x1 - x0, { seg: 20 }).at(0, -(x1 - x0) / 2, 0)).at((x0 + x1) / 2, y, z);
    return hull(c(wy - DOWN - 0.05), c(wy + UP)).sym('x');
  };
  const wellF = well(axF, 0.64, 1.4, 0.05);
  const wellR = well(axR, 0.62, 1.04, 0.04);
  const skirt = B(0.6, 1.2, 1.3, 1.26, 0.04, axR).sym('x');               // rear shroud covers only the top of the wheel
  const cockpit = cyl(1, 2, { seg: 24 }).scale(0.52, 1, 0.84).at(0, 0.38, CZ);
  const lightSlot = B(1.56, 0.16, 0.5, 0, 0.38, 2.3);
  const tailSlot = B(1.5, 0.13, 0.5, 0, 0.64, -2.3);
  const scoop = sphere(1, { seg: 16 }).scale(0.2, 0.13, 0.32).at(1.02, 0.62, -0.44).sym('x');      // side scoop pockets
  body0 = body0.cut(wellF, wellR, skirt, cockpit, lightSlot, tailSlot, ...(o.pods === 'pods' ? [] : [scoop]));
  if (o.nose === 'snub') body0 = body0.cut(B(3, 2, 1, 0, 1.25, 2.62));
  if (o.tail === 'kamm') body0 = body0.cut(B(3, 2, 1, 0, 1, -2.6));

  // colour panels: slices of the same mass, with a thin panel line between them
  const grow = (x0, x1, y0, y1, z0, z1, g) => B(x1 - x0 + 2 * g, y1 - y0 + 2 * g, z1 - z0 + 2 * g, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2).sym('x');
  const rFront = (g) => grow(0.5, 1.4, -1, 2, axF - 0.72, 2.8, g);
  const rRear = (g) => grow(0.48, 1.4, -1, 2, -2.8, axR + 0.56, g);
  const rHood = (g) => B(0.96 + 2 * g, 1 + 2 * g, 1.1 + 2 * g, 0, 1.0, 1.5);
  const hoodShape = body0.keep(rHood(0));
  const bodyShell = body0.cut(rFront(GAP), rRear(GAP), rHood(GAP));
  const fenders = body0.keep(rFront(0));
  const haunches = body0.keep(rRear(0));

  // dark where the slots, scoops and cockpit tub show their insides
  const darkIn = (f) => (f.z > 1.95 && f.y > 0.29 && f.y < 0.47 && Math.abs(f.x) < 0.8)
    || (f.z < -2.0 && f.y > 0.57 && f.y < 0.71 && Math.abs(f.x) < 0.76)
    || (f.y < 0.8 && Math.hypot(f.x / 0.52, (f.z - CZ) / 0.84) < 1.01)
    || (Math.abs(f.x) > 0.78 && Math.hypot((Math.abs(f.x) - 1.02) / 0.2, (f.y - 0.62) / 0.13, (f.z + 0.44) / 0.32) < 1.02);
  const glossy = { finish: 'glossy', grad: [0.0, 0.45], smooth: 70, under: 0.3 };
  const paintC = { swatch: o.paint, ...glossy, paint: [{ swatch: 'black', where: darkIn }] };
  const accentC = { swatch: o.accent, ...glossy, paint: [{ swatch: 'black', where: darkIn }] };
  const trim = { swatch: 'iron_dark', finish: 'satin', grad: [0.2, 0.6], smooth: 50 };

  // ---------------------------------------------------------------- nose and tail details
  const nose_slot = B(1.6, 0.18, 0.08, 0, 0.38, 2.06);
  const light_bar = box(1.34, 0.095, 0.1, { round: 0.045, seg: 2 }).at(0, 0.333, 2.11);
  // chin and tail lips follow the plan curve of the nose and tail
  const arcBand = (cz, rx, rz, a0, a1, t, flip) => {
    const n = 12, P = (r1, r2, a) => [Math.cos(a * Math.PI / 180) * r1, cz + flip * Math.sin(a * Math.PI / 180) * r2];
    const outer = Array.from({ length: n + 1 }, (_, i) => P(rx, rz, a0 + (a1 - a0) * i / n));
    const inner = Array.from({ length: n + 1 }, (_, i) => P(rx - t, rz - t, a1 - (a1 - a0) * i / n));
    return [...outer, ...inner];
  };
  const front_bumper = extrude(arcBand(1.84, 0.8, 0.43, 48, 132, 0.14, 1), 0.08).at(0, 0.205, 0);
  const rear_bumper = union(extrude(arcBand(-1.95, 0.9, 0.29, 52, 128, 0.16, -1), 0.1).at(0, 0.205, 0),
    B(0.04, 0.12, 0.28, 0.24, 0.26, -2.1).sym('x'));
  const tail_back = B(1.54, 0.15, 0.06, 0, 0.64, -2.12);
  const taillights = box(0.56, 0.095, 0.08, { round: 0.04, seg: 1 }).at(0.42, 0.593, -2.17).sym('x');
  const scoopIn = union(
    B(0.1, 0.22, 0.56, 0.84, 0.62, -0.44),
    B(0.1, 0.024, 0.46, 0.88, 0.6, -0.44), B(0.1, 0.024, 0.4, 0.88, 0.655, -0.44),        // two intake vanes
  ).sym('x');

  // ---------------------------------------------------------------- cockpit: dome, frame, interior
  const DZ = CZ, DY = 0.84, DRX = 0.6, DRY = 0.44, DRZ = 0.9;
  const shell = (rx, ry, rz) => sphere(1, { seg: o.roof === 'hardtop' ? 16 : 24 }).scale(rx, ry, rz).at(0, DY, DZ);
  const below = B(3, 2, 4, 0, DY - 1 + 0.001, 0);
  const dome = shell(DRX, DRY, DRZ).cut(shell(DRX - 0.02, DRY - 0.02, DRZ - 0.02), below);
  // a coaming round the cockpit: tall enough to meet the body everywhere, only its top lip shows
  const ringOut = cyl(1, 0.4, { seg: 24 }).scale(DRX + 0.04, 1, DRZ + 0.04), ringIn = cyl(1, 0.6, { seg: 24 }).scale(DRX - 0.035, 1, DRZ - 0.035).at(0, -0.1, 0);
  const frame = ringOut.cut(ringIn).at(0, DY + 0.065 - 0.4, DZ);
  const seat = union(
    box(0.56, 0.14, 0.5, { round: 0.06 }).at(0, 0.34, -0.22),                                  // cushion
    box(0.58, 0.58, 0.16, { round: 0.07 }).rot(-14, 0, 0).at(0, 0.4, -0.5),                     // backrest
    box(0.3, 0.2, 0.14, { round: 0.06 }).rot(-14, 0, 0).at(0, 0.96, -0.64),                     // headrest
  );
  const steering = union(
    torus(0.15, 0.026, { seg: 14, tube: 5 }).rot(65, 0, 0).at(0, 0.76, 0.4),
    cyl(0.03, 0.34, { seg: 6 }).rot(-65, 0, 0).at(0, 0.76, 0.4),
  );
  const dash = box(0.9, 0.16, 0.26, { round: 0.06 }).at(0, 0.62, 0.66);
  const floor = box(1.5, 0.06, 3.7).at(0, 0.212, -0.05);

  // roof choices
  let roofParts;
  if (o.roof === 'open') {
    const ws = shell(DRX + 0.01, DRY, DRZ).cut(shell(DRX - 0.01, DRY - 0.02, DRZ - 0.02), below, B(3, 2, 4, 0, DY + 0.2 + 1, 0), B(3, 3, 4, 0, 0, DZ + 0.3 - 2));
    const hoop = union(...[-1, 1].map((s) => cyl(0.04, 0.44, { seg: 8 }).at(s * 0.3, 0.8, -0.7)),
      torus(0.3, 0.04, { seg: 16, tube: 8 }).keep(B(1, 0.5, 1, 0, 0.25, 0)).rot(90, 0, 0).at(0, 1.24, -0.7));
    roofParts = [part('windscreen', ws, { swatch: 'white', finish: 'glass', smooth: 70 }), part('roll_hoop', hoop, { swatch: 'steel', finish: 'metal', smooth: 50 })];
  } else if (o.roof === 'hardtop') {
    const cutY = DY + 0.24, rearZ = DZ - DRZ + 0.3;          // roof panel over the top, solid behind the head
    const top = dome.keep(union(B(3, 2, 4, 0, cutY + 1, 0), B(3, 3, 2, 0, DY + 1.5, rearZ - 1)));
    const glass = dome.cut(B(3, 2, 4, 0, cutY + GAP + 1, 0), B(3, 3, 2, 0, DY + 1.5, rearZ - 1 + GAP));
    roofParts = [part('hardtop', top, { swatch: o.paint, ...glossy }), part('canopy', glass, { swatch: 'white', finish: 'glass', smooth: 70 })];
  } else roofParts = [part('canopy', dome, { swatch: 'white', finish: 'glass', smooth: 70 })];

  // ---------------------------------------------------------------- turbine floating in its cradle on the rear deck
  // One engine built at the origin (intake face at z = 0, pointing -Z), then scaled and placed for each x.
  const along = (s) => s.rot(-90, 0, 0);
  const TS = PL.xs.length > 1 ? 14 : 20;                  // sides shared by every turbine piece so their corners line up
  const turbine1 = along(lathe([[0.2, 0], [0.27, 0.02], [0.285, 0.07], [0.27, 0.125], [0.245, 0.15],      // rolled intake lip
    [0.245, 0.2], [0.26, 0.215], [0.26, 0.27], [0.245, 0.285], [0.245, 0.33], [0.26, 0.345], [0.26, 0.4], [0.245, 0.415],   // ribbed compressor
    [0.245, 0.72], [0.255, 0.76], [0.235, 0.9], [0.19, 1.05], [0.165, TL]], { seg: TS }))
    .cut(along(cyl(0.21, 0.17, { seg: TS }).at(0, -0.01, 0)), along(cyl(0.13, 0.2, { seg: TS }).at(0, TL - 0.18, 0)))
    .add(along(cone(0.085, 0.14, { seg: 10 }).rot(180, 0, 0).at(0, 0.16, 0)),                                // intake spinner
      along(box(0.19, 0.03, 0.012).at(0.105, 0.12, 0).radial(8)));                                          // fan blades
  const ring1 = along(lathe([[0.242, 0.47], [0.264, 0.484], [0.264, 0.676], [0.242, 0.69]], { seg: TS, closed: true }));
  const core1 = along(cyl(0.12, 0.03, { seg: TS }).at(0, TL - 0.17, 0));
  const place = (shape, x) => shape.scale(TK).at(x, TY, TZ);
  const turbine = union(...PL.xs.map((x) => place(turbine1, x)));
  const turbine_band = union(...PL.xs.map((x) => place(ring1, x)));
  const core = union(...PL.xs.map((x) => place(core1, x)));
  // Pylons from the deck (or the body below) up to each engine; none for an engine slung under the tail.
  const deck = o.turbine === 'roof' ? DY + 0.2 : 0.8;
  const pyH = TY - 0.1 * TK - deck;
  const pylon = pyH > 0.04 ? union(...PL.xs.flatMap((x) => [TZ - 0.3 * TK, TZ - 0.85 * TK].map((z) =>
    slab([[-0.2 * TK, 0], [0.2 * TK, 0], [0.09 * TK, pyH + 0.02], [-0.09 * TK, pyH + 0.02]], 0.12 * TK).at(x, deck - 0.02, z)))) : null;

  // ---------------------------------------------------------------- wheels: matte tyre spins; glossy disc rides on it
  const wheel = (name, sx, z, wx) => {
    const out = (s) => (sx > 0 ? s : s.mirror('x'));     // build for the left side, mirror for the right
    const tyre = layX(lathe([[R - 0.15, -tw / 2], [R - 0.035, -tw / 2], [R, -tw / 2 + 0.055], [R, tw / 2 - 0.055], [R - 0.035, tw / 2], [R - 0.15, tw / 2]], { seg: 24, closed: true }));
    // disc: face set just inside the sidewall, a raised accent ring, a domed hub cap; outer face toward +X on the left
    const disc = layX(lathe([[0, -0.1], [R - 0.14, -0.1], [R - 0.14, 0.125], [0.255, 0.14], [0.25, 0.16], [0.17, 0.16], [0.16, 0.142],
      [0.09, 0.15], [0, 0.19]], { seg: 20 })).mirror('x').at(0.012, 0, 0);
    const rad = (f) => Math.hypot(f.y - wy, f.z - z);
    return [
      part(name, out(tyre).at(sx * wx, wy, z), { swatch: 'black', finish: 'matte', grad: [0.3, 0.9], smooth: 60, under: 0.4,
        joint: { type: 'spin', pivot: [sx * wx, wy, z], axis: [1, 0, 0] } }),
      part(name + '_disc', out(disc).at(sx * wx, wy, z), { swatch: o.paint, ...glossy, rides: name,
        paint: [{ swatch: o.accent, where: (f) => rad(f) > 0.155 && rad(f) < 0.262 && Math.abs(f.x) > wx + 0.142 }, { swatch: 'iron_dark', where: (f) => rad(f) < 0.095 && Math.abs(f.x) > wx + 0.142 }] }),
    ];
  };

  return [
    part('body_shell', bodyShell, paintC),
    part('hood', hoodShape, paintC),
    part('fenders_front', fenders, accentC),
    part('haunches', haunches, accentC),
    part('front_bumper', front_bumper, trim),
    part('rear_bumper', rear_bumper, trim),
    part('nose_slot', nose_slot, { swatch: 'black', finish: 'satin', grad: 'flat' }),
    part('light_bar', light_bar, { swatch: 'glow_cyan', finish: 'glow', grad: 'flat', smooth: 60 }),
    part('tail_slot', tail_back, { swatch: 'black', finish: 'satin', grad: 'flat' }),
    part('taillights', taillights, { swatch: 'crimson', finish: 'glow', grad: 'flat', smooth: 60 }),
    ...(o.pods === 'pods' ? [] : [part('side_scoops', scoopIn, { swatch: 'iron_dark', finish: 'satin', grad: [0.3, 0.8], smooth: 50 })]),
    ...roofParts,
    part('canopy_frame', frame, { swatch: 'steel', finish: 'polished', grad: [0.05, 0.4], smooth: 50 }),
    part('seat', seat, { swatch: 'grey', finish: 'satin', grad: [0.2, 0.8], smooth: 50 }),
    part('steering_wheel', steering, { swatch: 'iron_dark', finish: 'satin', smooth: 50 }),
    part('dash', dash, { swatch: 'iron_dark', finish: 'satin', grad: [0.2, 0.7], smooth: 50 }),
    part('floor', floor, { swatch: 'iron_dark', grad: 'flat' }),
    part('turbine', turbine, { swatch: 'steel', finish: 'metal', grad: [0.0, 0.5], smooth: 50 }),
    part('turbine_band', turbine_band, { swatch: o.accent, ...glossy }),
    ...(pylon ? [part('turbine_mount', pylon, { swatch: 'iron_dark', finish: 'satin', smooth: 50 })] : []),
    // F-295 body extras
    ...(o.nose === 'blade' ? [part('nose_blade', B(1.2, 0.03, 0.45, 0, 0.215, 2.25), { swatch: 'iron_dark', finish: 'satin', grad: 'flat' })] : []),
    ...(o.tail === 'fins' ? [part('tail_fins', union(...S(0.72).map((x) => slab([[-0.3, 0], [0.32, 0], [0.05, 0.42], [-0.12, 0.42]], 0.06).rot(0, 90, 0).at(x, 1.0, -1.85))), { swatch: o.accent, ...glossy })] : []),
    ...(o.pods === 'pods' ? [part('side_pods', union(...S(1).map((s) => capsule(0.17, 1.2).rot(90, 0, 0).at(s * 0.98, 0.5, -0.3))), { swatch: o.accent, ...glossy })] : []),
    part('turbine_core', core, { swatch: 'orange', finish: 'glow', grad: 'flat' }),
    ...wheel('wheel_front_left', 1, axF, wxF), ...wheel('wheel_front_right', -1, axF, wxF),
    ...wheel('wheel_rear_left', 1, axR, wxR), ...wheel('wheel_rear_right', -1, axR, wxR),
    anchor('driver_seat', [0, 0.41, -0.22]),
    anchor('gadget_front', [0, 0.62, 1.72]),
    anchor('gadget_top', [0, DY + DRY + 0.02, DZ]),
    anchor('gadget_rear', [0, 0.72, -2.22], { rot: [0, 180, 0] }),
    anchor('exhaust', [PL.xs[0], TY, TZ - TL * TK - 0.02], { rot: [0, 180, 0] }),   // F-295: follows the turbine
    anchor('headlight_left', [0.6, 0.38, 2.2]),
    anchor('headlight_right', [-0.6, 0.38, 2.2]),
  ];
};
