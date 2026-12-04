/*
The Mauler: RacerRoyale's muscle car. Original design: low and thick, a long bonnet with a power bulge, a short
chopped fastback cabin with light glossy glass in raised body-colour frames, wide swollen rear haunches with rounded
crowns over big staggered rear tyres, a shallow flank crease between fender and haunch, a rounded nose with a real
grille pocket (chrome bars set back over a dark backing), big round inset headlights, a slim chrome front bumper with
a chin spoiler, twin exhausts socketed in a chrome rear bumper, a full-width taillight bar and a raised ducktail.
Smooth glossy style (not toon), built like the Wedge: one sculpted blob body (tub egg + one fender egg and one haunch
egg per side for a Coke-bottle plan, a nose egg, a soft-cut flank crease), then clean solid cuts for the arches,
grille pocket, lamp sockets, exhaust holes and the cockpit. Accent stripes are thin shells 4 mm proud of the paint.
Faces +Z, stands on y = 0, metres. Car's LEFT is +X.

CONTRACT (the game depends on these names)
wheels wheel_{front,rear}_{left,right} spin about X at the wheel centre; anchors driver_seat, gadget_front, gadget_top,
gadget_rear, exhaust (points -Z), headlight_left, headlight_right; options paint, accent, spoiler, bonnet.
*/
export const meta = { name: 'mauler', budget: 9000, origin: 'base', scaleClass: 'vehicle' };

const WHEELS = ['wheel_front_left', 'wheel_front_right', 'wheel_rear_left', 'wheel_rear_right'];
const RIMS = WHEELS.map((w) => w + '_rim');
export const options = {
  paint: { label: 'Paint', on: ['body_shell', 'roof'], choices: ['crimson', 'red', 'black', 'blue', 'green', 'orange', 'white', 'purple', 'yellow'], default: 'crimson' },
  accent: { label: 'Accent', on: ['haunch_stripes', 'bonnet_bulge', 'spoiler', ...RIMS], choices: ['orange', 'red', 'white', 'gold', 'teal', 'yellow'], default: 'orange' },
  spoiler: { label: 'Spoiler', on: ['spoiler'], choices: ['ducktail', 'wing', 'none'], default: 'ducktail' },
  bonnet: { label: 'Bonnet', on: ['bonnet_bulge'], choices: ['bulge', 'scoop'], default: 'bulge' },
};

const spin = (v) => Object.fromEntries(WHEELS.map((w) => [w, v]));
export const states = {
  off: { glow: { headlights: 0, taillights: 0.25 } },
  on: { glow: { headlights: 1.4, taillights: 0.8 } },
  driving: { glow: { headlights: 1.4, taillights: 0.8 }, spin: spin(2) },
  braking: { glow: { headlights: 1.4, taillights: 3 }, spin: spin(0.4) },
};

export default ({ box, cyl, sphere, torus, lathe, extrude, slab, sweep, blob, hull, union, part, anchor }, o) => {
  const RF = 0.48, RR = 0.56;                      // rears a touch larger
  const axF = 1.42, axR = -1.42;
  const twF = 0.375, twR = 0.475;
  const LIPF = 1.0, LIPR = 1.04;                   // tyre outer face = fender width at the arch lip
  const wxF = LIPF - 0.015 - twF / 2, wxR = LIPR - 0.015 - twR / 2;   // tyre face 15 mm inside the arch lip plane
  const GF = 0.03, GR = 0.05;                      // gap between tyre and arch cut, front and rear
  const gv = (v, i) => (Array.isArray(v) ? v[i] : [v.x, v.y, v.z][i]);
  const B = (w, h, d, x, y, z) => box(w, h, d).at(x, y - h / 2, z);   // centred box
  const layX = (s) => s.rot(0, 0, 90);
  const S = (f) => [f, -f];
  const side = (pts, depth) => slab(pts, depth).rot(0, 90, 0);   // side-view outline [-z, y], thickness along X
  const zcyl = (r, len, seg) => cyl(r, len, { seg }).rot(90, 0, 0);   // along +Z from z = 0

  // ---------------------------------------------------------------- body: one blob, Coke-bottle plan
  const items = [
    { box: [0, 0.54, -0.15, 1.66, 0.64, 4.1, 0.14] },                                // core, sill at 0.22
    { egg: [0, 0.6, 0, 0.93, 0.38, 2.15] },                                          // tub, door sides ~0.94
    { egg: [0, 0.48, 2.05, 0.95, 0.3, 0.3] },                                        // rounded nose
    ...S(1).map((s) => ({ egg: [s * 0.795, 0.74, axF, 0.3, 0.31, 0.64] })),          // front fenders, smaller crown
    ...S(1).map((s) => ({ egg: [s * 0.81, 0.86, axR, 0.34, 0.36, 0.86] })),          // big rear haunches, round crown
    ...S(1).map((s) => ({ egg: [s * 0.6, 0.9, axR, 0.2, 0.33, 0.72] })),             // haunch crown carried inboard so the arch cut never breaks the deck
    ...S(1).map((s) => ({ pill: [[s * 0.95, 0.54, 0.85], [s * 0.95, 0.54, -0.75], 0.03, 0.03], cut: true, smooth: 0.02 })),   // flank crease
  ];
  const bodyRaw = blob(items, { smooth: 0.14, detail: 0.035, tris: 1720 });
  let body0 = bodyRaw;
  // probes of the uncut body: surface height over (x, z) and rear face z at (x, y)
  const num = (v, d) => (Number.isFinite(v) ? v : d);
  const topY = (x, z) => num(gv(bodyRaw.keep(box(0.03, 3, 0.03).at(x, 0, z)).bounds().max, 1), 0.9);
  const rearZ = (x, y) => num(gv(bodyRaw.keep(box(0.03, 0.03, 1).at(x, y - 0.015, -2.0)).bounds().min, 2), -2.2);
  const arch = (sx, z, R, lip, tw, gap) => {
    const x1 = 1.4, L = x1 - (lip - tw - 0.03);
    const c = cyl(R + gap, L, { seg: 20 });
    return sx > 0 ? c.rot(0, 0, 90).at(x1, R, z) : c.rot(0, 0, -90).at(-x1, R, z);
  };
  // smooth turned lip round each arch: a clean ring a touch inside the cut, flared 14 mm proud, open below the sill
  const lipRing = (sx, z, R, lip, gap) => {
    const ri = R + gap - 0.006, ro = R + gap + 0.03, L = 0.2;
    const r = lathe([[ri, 0], [ro, 0], [ro, L - 0.004], [ri, L + 0.014]], { seg: 20, closed: true })
      .rot(0, 0, -90).at(lip - L, R, z).cut(B(0.6, 0.6, 2, lip - 0.1, -0.06, z));
    return sx > 0 ? r : r.mirror('x');
  };
  const TY = 0.62, zTc = rearZ(0, TY), zTe = rearZ(0.68, TY);
  const zT = Math.max(zTc, zTe), zTr = Math.min(zTc, zTe);                          // most forward and rearmost tail face along the bar
  const tailPocket = B(1.52, 0.16, 0.5, 0, TY, zT + 0.03 - 0.25);                   // recess, back wall 3 cm in
  const EX = 0.45, EY = 0.32;
  const exHoles = union(...S(EX).map((x) => zcyl(0.07, 0.4, 10).at(x, EY, -2.5)));
  const grillePocket = B(0.68, 0.24, 0.4, 0, 0.52, 2.47);                           // back wall at z 2.27, ~7 cm behind the nose
  const LX = 0.6, LY = 0.55, LR = 0.16;                                             // big round headlights on the fender fronts
  const lampSockets = union(...S(LX).map((x) => zcyl(LR + 0.005, 0.4, 12).at(x, LY, 2.2)));
  body0 = body0.cut(arch(1, axF, RF, LIPF, twF, GF), arch(-1, axF, RF, LIPF, twF, GF), arch(1, axR, RR, LIPR, twR, GR), arch(-1, axR, RR, LIPR, twR, GR),
    tailPocket, exHoles, grillePocket, lampSockets);
  const cockpit = sphere(1, { seg: 10 }).scale(0.58, 0.22, 0.85).at(0, 0.92, -0.5);   // hollow under the glass
  const body = body0.cut(cockpit).add(lipRing(1, axF, RF, LIPF, GF), lipRing(-1, axF, RF, LIPF, GF), lipRing(1, axR, RR, LIPR, GR), lipRing(-1, axR, RR, LIPR, GR));

  // accent stripes: twin low-detail strips over bonnet and deck that follow the probed body surface 4 mm proud
  // (clean straight edges, sunk 3 cm), plus a thin tapered flash shell on each door
  const stripeBox = (g) => B(0.16 + 2 * g, 0.75, 4.9, 0.13, 1.07, 0).sym('x');
  const strip = (zs) => {
    const ys = zs.map((z) => Math.max(topY(0.07, z), topY(0.19, z)) + 0.01);
    const pts = [...zs.map((z, i) => [-z, ys[i] - 0.03]).reverse(), ...zs.map((z, i) => [-z, ys[i]])];
    return side(pts, 0.16).at(0.13, 0, 0).sym('x');
  };
  const flash = side([[0.85, 0.6], [0.85, 0.8], [-0.92, 0.715], [-0.92, 0.685]], 0.6).at(1.0, 0, 0);
  const fl = (s) => body0.at(s * 0.008, 0, 0).cut(body0).keep(s > 0 ? flash : flash.mirror('x'));
  const bodyStripes = union(strip([0.5, 0.8, 1.1, 1.4, 1.6, 1.75, 1.88, 1.98, 2.06, 2.13, 2.18]), strip([-2.14, -2.08, -2.0, -1.9, -1.75, -1.6]), fl(1), fl(-1));

  // only faces that look into the well (toward the axle) or its inner end wall go dark, never the fender skin at the lip
  const wellIn = (f) => [[axF, RF, LIPF, GF], [axR, RR, LIPR, GR]].some(([az, R, lip, gap]) => {
    const dy = f.y - R, dz = f.z - az, d = Math.hypot(dy, dz) || 1;
    if (Math.abs(f.x) < 0.5 || d > R + gap + 0.006) return false;
    return (f.ny * dy + f.nz * dz) / d < -0.5 || (Math.abs(f.nx) > 0.8 && Math.abs(f.x) < lip - 0.12);
  });
  const darkIn = (f) => {
    const ax = Math.abs(f.x);
    return (f.y < 0.3 && f.ny < -0.35) || f.y < 0.232 || wellIn(f)                    // underside only: nose and tail stay body colour
      || (f.z > 2.26 && ax < 0.345 && f.y > 0.395 && f.y < 0.645)                    // grille pocket walls
      || (f.z > 2.18 && Math.hypot(ax - LX, f.y - LY) < LR + 0.01)                    // lamp sockets
      || (f.z < zT + 0.04 && ax < 0.765 && f.y > 0.535 && f.y < 0.705)                // taillight pocket
      || (f.z < -2.05 && Math.hypot(ax - EX, f.y - EY) < 0.073);                      // exhaust sockets
  };
  const tubIn = (f) => Math.abs(f.x) < 0.56 && f.y > 0.69 && f.y < 0.9 && f.z > -1.35 && f.z < 0.3 && f.ny > -0.2;   // cockpit tub, light so the glass reads clear

  // ---------------------------------------------------------------- cabin: hollow chopped fastback shell, framed glass
  const low = (s) => s.at(0, -0.82, 0).scale(1, 0.87, 1).at(0, 0.82, 0);           // roof 5% lower overall
  const cabinShape = (k, drop = 0) => hull(
    box(1.42 - 2 * k, 0.05 + drop, 2.25 - 2 * k).at(0, 0.82 - drop, -0.55),
    box(1.3 - 2 * k, 0.05, 1.55 - 2 * k).at(0, 1.06 - k, -0.45),
    box(0.98 - 2 * k, 0.07, 0.8 - 2 * k).at(0, 1.29 - k, -0.32),
  );
  const shell = (kOut, kIn) => cabinShape(kOut).cut(cabinShape(kIn, 0.06));
  const cutters = (g) => union(
    slab([[-0.58 + g, 0.97 + g], [0.58 - g, 0.97 + g], [0.46 - g, 1.24 - g], [-0.46 + g, 1.24 - g]], 0.8).at(0, 0, 0.42),   // windscreen
    slab([[-0.42 + g, 0.99 + g], [0.42 - g, 0.99 + g], [0.34 - g, 1.22 - g], [-0.34 + g, 1.22 - g]], 0.8).at(0, 0, -1.2), // fastback glass
    side([[-0.38 + g, 0.99 + g], [0.2 - g, 0.99 + g], [0.2 - g, 1.22 - g], [-0.04 + g, 1.22 - g]], 0.9).at(1.0 + g, 0, 0).sym('x'), // door glass
    side([[0.3 + g, 0.99 + g], [0.74 - g, 0.99 + g], [0.42 - g, 1.22 - g], [0.3 + g, 1.22 - g]], 0.9).at(1.0 + g, 0, 0).sym('x'),   // quarter glass
  );
  const mirrors = union(
    B(0.14, 0.03, 0.05, 0.78, 0.98, 0.3),
    sphere(1, { seg: 6 }).scale(0.06, 0.05, 0.085).at(0.86, 0.99, 0.3),
  ).sym('x');
  const winFrames = shell(-0.008, 0.03).keep(cutters(-0.05)).cut(cutters(0.02));   // raised body-colour frame, ~5 cm wide
  const roof = low(shell(0, 0.04).cut(cutters(0)).add(winFrames)).add(mirrors);
  const roofStripes = low(shell(-0.004, 0.01).keep(stripeBox(0)).cut(cutters(-0.06)));   // header to rear glass only
  const glass = low(shell(0.002, 0.012).keep(cutters(-0.012)));                      // 1 cm panes set 1 cm inside the frame face
  const haunch_stripes = union(bodyStripes, roofStripes);

  const glossy = { finish: 'glossy', grad: [0.0, 0.45], smooth: 60, under: 0.3 };
  const chrome = { swatch: 'steel', finish: 'chrome', grad: [0.0, 0.3], smooth: 40 };

  // ---------------------------------------------------------------- bonnet: wedge power bulge, 5.5 cm high at the rear, fading
  // into the bonnet at the front, with a dark cowl slot cut in its rear face; the scoop choice adds a shaker box on top
  const BZ0 = 0.72;                                                                  // rear face of the bulge
  const yT = Math.max(topY(0, BZ0), topY(0, 0.9), topY(0, 1.08)) + 0.055;
  const yM = topY(0, 1.3) + 0.035, yF = topY(0, 1.62) + 0.004;
  let bulge = hull(
    B(0.56, 0.16, 0.36, 0, yT - 0.08, BZ0 + 0.18),
    B(0.5, 0.12, 0.1, 0, yM - 0.06, 1.3),
    B(0.36, 0.08, 0.06, 0, yF - 0.04, 1.62),
  );
  if (o.bonnet === 'scoop') bulge = bulge.add(B(0.36, 0.1, 0.4, 0, yT + 0.03, 1.0)).cut(B(0.3, 0.05, 0.12, 0, yT + 0.045, 1.2));
  bulge = bulge.cut(B(0.4, 0.033, 0.12, 0, yT - 0.0285, BZ0));
  const scoopMouth = (f) => {
    const ax = Math.abs(f.x);
    return (ax < 0.204 && f.y > yT - 0.049 && f.y < yT - 0.008 && f.z > BZ0 + 0.004 && f.z < BZ0 + 0.064)
      || (o.bonnet === 'scoop' && ax < 0.154 && f.y > yT + 0.016 && f.y < yT + 0.074 && f.z > 1.136 && f.z < 1.196);
  };

  // ---------------------------------------------------------------- nose: grille pocket, chrome bars, slim bumper, chin, lamps
  const arcBand = (cz, rx, rz, a0, a1, t, flip) => {
    const n = 8, P = (r1, r2, a) => [Math.cos(a * Math.PI / 180) * r1, cz + flip * Math.sin(a * Math.PI / 180) * r2];
    const outer = Array.from({ length: n + 1 }, (_, i) => P(rx, rz, a0 + (a1 - a0) * i / n));
    const inner = Array.from({ length: n + 1 }, (_, i) => P(rx - t, rz - t, a1 - (a1 - a0) * i / n));
    return flip > 0 ? [...outer, ...inner].reverse() : [...outer, ...inner];
  };
  const grille = B(0.76, 0.3, 0.05, 0, 0.52, 2.255);                                // dark backing, face 2.28, ~7 cm behind the nose
  const bars = union(...[0.43, 0.49, 0.55, 0.61].map((y) => B(0.72, 0.03, 0.05, 0, y, 2.3)));   // four chrome bars, sunk 5 mm in the backing, ends in the pocket walls
  const headlights = union(...S(LX).map((x) => zcyl(LR, 0.05, 12).at(x, LY, 2.17)));
  const bezels = union(...S(LX).map((x) => torus(LR + 0.012, 0.02, { seg: 12, tube: 4 }).rot(90, 0, 0).at(x, LY, 2.215)));
  const bumperPath = Array.from({ length: 9 }, (_, i) => {
    const a = (22 + 136 * i / 8) * Math.PI / 180;
    return [-Math.cos(a) * 0.93, 0.32, 1.89 + Math.sin(a) * 0.48];
  });
  const frontBumper = sweep(bumperPath, { profile: 0.06, sides: 6 });
  const chin = extrude(arcBand(1.89, 0.86, 0.55, 28, 152, 0.2, 1), 0.04)
    .at(0, 0, -2.24).rot(10, 0, 0).at(0, 0.25, 2.24);                              // projects ~0.1 m, tipped down 10 deg
  const rearBumper = extrude(arcBand(-2.0, 0.92, 0.3, 40, 140, 0.14, -1), 0.24).at(0, 0.21, 0).cut(exHoles);   // deep enough to seat the tips
  // taillight housing: chrome frame 2 cm proud of the tail, lapping the edge of the recess, plus two dividers
  const sD = (zT + 0.06) - (zTr - 0.02), sZ = (zT + 0.06 + zTr - 0.02) / 2;
  const tailSurround = B(1.6, 0.22, sD, 0, TY, sZ).cut(B(1.46, 0.12, 1, 0, TY, sZ))
    .add(B(0.03, 0.14, sD, 0.25, TY, sZ).sym('x'));
  const bumpers = union(bezels, bars, frontBumper, chin, rearBumper, tailSurround);

  // ---------------------------------------------------------------- tail
  const taillights = B(1.5, 0.14, 0.1, 0, TY, zT + 0.02 + 0.05);                   // one full-width bar, face 2 cm inside the tail panel
  // twin chrome tips: turned rings (bore 0.045, wall 0.065, flared to 0.075 at the lip), 0.22 long, 8 cm out of the bumper
  const exFace = -2.0 - 0.3 * Math.sqrt(1 - (EX / 0.92) ** 2);                      // rear bumper face at the tip
  const exZ0 = exFace - 0.08 + 0.22;
  const pipe = union(
    lathe([[0.045, 0], [0.065, 0], [0.065, 0.16], [0.075, 0.2], [0.075, 0.22], [0.045, 0.22]], { seg: 10, closed: true }),
    cyl(0.05, 0.05, { seg: 10 }).at(0, 0.05, 0),
  ).rot(-90, 0, 0);                                                                  // flared lip at -Z
  const exhausts = union(...S(EX).map((x) => pipe.at(x, EY, exZ0)));
  const exInner = (f) => Math.hypot(Math.abs(f.x) - EX, f.y - EY) < 0.04 && Math.abs(f.nz) > 0.8 && f.z < exZ0 - 0.08 && f.z > exZ0 - 0.12;
  // ducktail: a wedge that sweeps up out of the deck, 7 cm high at the trailing edge, sunk 1 cm, undercut behind
  const duck = () => {
    const d0 = topY(0, -1.85), d1 = topY(0, -2.13), t = Math.max(d0, d1) + 0.07;
    return side([[0, d0 - 0.012], [0.3, d1 - 0.04], [0.38, t - 0.035], [0.38, t], [0, d0 + 0.004]], 1.62).at(0, 0, -1.85);
  };
  const spoiler = o.spoiler === 'wing'
    ? union(
      side([[0, 0.02], [0.4, 0], [0.42, 0.05], [0.04, 0.075]], 1.72).at(0, 1.13, -1.82),
      ...S(0.52).map((x) => side([[0, 0], [0.18, 0], [0.14, 0.27], [0.06, 0.27]], 0.05).at(x, 0.8, -1.85)),
      ...S(0.86).map((x) => side([[-0.02, 0], [0.44, 0], [0.44, 0.17], [0.02, 0.14]], 0.04).at(x, 1.06, -1.82)))
    : o.spoiler === 'ducktail'
      ? duck()
      : null;
  const seat =union(B(0.36, 0.5, 0.12, 0.34, 0.96, -0.5), B(0.36, 0.1, 0.36, 0.34, 0.76, -0.3)).sym('x');
  const floor = B(1.1, 0.05, 3.9, 0, 0.22, 0);

  // ---------------------------------------------------------------- wheels: treaded tyre spins, deep dished rim rides on it
  const wheel = (name, sx, z, wx, R, tw) => {
    const out = (s) => (sx > 0 ? s : s.mirror('x'));
    const h = tw / 2;
    // carcass: bead tucked in, sidewall bulging out to its widest at mid-height, rounded shoulder into the tread base
    const carcass = lathe([[R - 0.15, -h + 0.03], [R - 0.1, -h], [R - 0.05, -h + 0.008], [R - 0.022, -h + 0.04],
      [R - 0.022, h - 0.04], [R - 0.05, h - 0.008], [R - 0.1, h], [R - 0.15, h - 0.03]], { seg: 16, closed: true });
    // bold chevron tread: two staggered rows of angled blocks, 2.2 cm proud of the carcass
    const L = h - 0.025;
    const block = (yc, a) => box(0.04, L, 0.1).at(0, -L / 2, 0).rot(a, 0, 0).at(R - 0.02, yc, 0);
    const tyre = layX(carcass);
    const tread = layX(union(
      block(L / 2 + 0.01, 20).radial(7),
      block(-L / 2 - 0.01, -20).radial(7).rot(0, 360 / 14, 0),
    ));
    const rimR = R - 0.14, lip = h - 0.008, fy = lip - 0.08;
    const rim = layX(union(
      lathe([[0, -h + 0.04], [rimR, -h + 0.04], [rimR, lip], [rimR - 0.045, lip], [rimR - 0.055, fy], [0, fy]], { seg: 8 }),
      box(rimR - 0.09, 0.045, 0.09).rot(10, 0, 0).at((rimR - 0.09) / 2 + 0.035, fy - 0.012, 0).radial(5),
      cyl(0.07, 0.045, { seg: 8 }).at(0, fy - 0.005, 0),
    )).mirror('x');
    const ax = (f) => Math.abs(f.x) - wx, rad = (f) => Math.hypot(f.y - R, f.z - z);
    return [
      part(name, out(tyre).at(sx * wx, R, z), { swatch: 'black', finish: 'matte', grad: [0.3, 0.9], smooth: 50, under: 0.4,
        joint: { type: 'spin', pivot: [sx * wx, R, z], axis: [1, 0, 0] } }),
      part(name + '_tread', out(tread).at(sx * wx, R, z), { swatch: 'black', finish: 'matte', grad: [0.3, 0.9], smooth: 30, under: 0.4, rides: name }),
      part(name + '_rim', out(rim).at(sx * wx, R, z), { swatch: o.accent, ...glossy, smooth: 50, rides: name,
        paint: [{ swatch: 'black', where: (f) => ax(f) < fy + 0.005 && rad(f) > 0.075 && rad(f) < rimR - 0.05 },
          { swatch: 'steel', where: (f) => rad(f) < 0.072 && ax(f) > fy + 0.01 }] }),
    ];
  };

  return [
    part('body_shell', body, { swatch: o.paint, ...glossy, paint: [{ swatch: 'black', where: darkIn }, { swatch: 'iron_dark', where: tubIn }] }),
    part('haunch_stripes', haunch_stripes, { swatch: o.accent, ...glossy }),
    part('bonnet_bulge', bulge, { swatch: o.accent, ...glossy, smooth: 40, paint: [{ swatch: 'black', where: scoopMouth }] }),
    part('roof', roof, { swatch: o.paint, ...glossy }),
    part('windows', glass, { swatch: 'white', finish: 'glass', smooth: 70 }),
    part('grille', grille, { swatch: 'iron_dark', finish: 'satin', grad: [0.3, 0.7], smooth: 40 }),
    part('headlights', headlights, { swatch: 'white', finish: 'glow', grad: 'flat', smooth: 60 }),
    part('bumpers', bumpers, chrome),
    part('taillights', taillights, { swatch: 'red', finish: 'glow', grad: 'flat', smooth: 60 }),
    part('exhaust_pipes', exhausts, { ...chrome, paint: [{ swatch: 'black', where: exInner }] }),
    ...(spoiler ? [part('spoiler', spoiler, { swatch: o.accent, ...glossy, smooth: 30 })] : []),
    part('seat', seat, { swatch: 'leather',finish: 'satin', grad: [0.2, 0.8] }),
    part('floor', floor, { swatch: 'iron_dark', grad: 'flat' }),
    ...wheel('wheel_front_left', 1, axF, wxF, RF, twF), ...wheel('wheel_front_right', -1, axF, wxF, RF, twF),
    ...wheel('wheel_rear_left', 1, axR, wxR, RR, twR), ...wheel('wheel_rear_right', -1, axR, wxR, RR, twR),
    anchor('driver_seat', [0.34, 0.4, -0.5]),
    anchor('gadget_front', [0, 0.95, 1.6]),
    anchor('gadget_top', [0, 1.3, -0.3]),
    anchor('gadget_rear', [0, 0.95, -2.2], { rot: [0, 180, 0] }),
    anchor('exhaust', [0, EY, -2.4], { rot: [0, 180, 0] }),
    anchor('headlight_left', [LX, LY, 2.25]),
    anchor('headlight_right', [-LX, LY, 2.25]),
  ];
};
