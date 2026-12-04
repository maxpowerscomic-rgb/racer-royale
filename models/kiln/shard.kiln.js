/*
The Shard: RacerRoyale's sharp wedge. The same doorstop-wedge idea as the Wedge, cut from hard facets: a knife nose
with a splitter edge, crisp creases along the flanks, angular fender blades over the front wheels, a faceted
canopy, and a tail cut square with two raked blades either side of a hexagonal turbine.
Smooth glossy paint but hard creases (low smoothing angle). Faces +Z, stands on y = 0, metres. Car's LEFT is +X.

CONTRACT: wheels wheel_{front,rear}_{left,right} spin about X at the wheel centre; anchors driver_seat, gadget_front,
gadget_top, gadget_rear, exhaust (points -Z), headlight_left, headlight_right; options paint, accent, blades.
*/
export const meta = { name: 'shard', budget: 9000, origin: 'base', scaleClass: 'vehicle' };

const WHEELS = ['wheel_front_left', 'wheel_front_right', 'wheel_rear_left', 'wheel_rear_right'];
const DISCS = WHEELS.map((w) => w + '_disc');
export const options = {
  paint: { label: 'Paint', on: ['body_shell'], choices: ['white', 'red', 'blue', 'purple', 'green', 'yellow', 'orange', 'black'], default: 'white' },
  accent: { label: 'Accent', on: ['fender_blades', 'tail_blades', 'crease_stripe', 'turbine_band', ...DISCS], choices: ['red', 'black', 'gold', 'teal', 'yellow', 'orange'], default: 'red' },
  blades: { label: 'Tail blades', on: ['tail_blades'], choices: ['raked', 'tall', 'none'], default: 'raked' },
};

const spin = (v) => Object.fromEntries(WHEELS.map((w) => [w, v]));
export const states = {
  off: { glow: { light_strip: 0, taillights: 0.25, turbine_core: 0 } },
  on: { glow: { light_strip: 1.6, taillights: 0.8, turbine_core: 0.4 } },
  driving: { glow: { light_strip: 1.6, taillights: 0.8, turbine_core: 1.4 }, spin: spin(2.4) },
  braking: { glow: { light_strip: 1.6, taillights: 3, turbine_core: 0.6 }, spin: spin(0.5) },
};

export default ({ box, cyl, lathe, slab, hull, union, part, anchor }, o) => {
  const R = 0.44, wxF = 0.86, wxR = 0.84, tw = 0.34;
  const axF = 1.45, axR = -1.5;
  const UP = 0.12, DOWN = 0.3, GAP = 0.005;
  const layX = (s) => s.rot(0, 0, 90);
  const S = (f) => [f, -f];
  const P = (x, y, z) => box(0.01, 0.01, 0.01).at(x, y - 0.005, z);    // a point for hulls
  const PS = (x, y, z) => [P(x, y, z), P(-x, y, z)];                   // the point and its mirror

  // ---------------------------------------------------------------- body: one faceted hull, then cuts
  const body0 = hull(
    ...PS(0.12, 0.24, 2.45), ...PS(0.05, 0.3, 2.5),                    // knife nose
    ...PS(0.7, 0.24, 1.95), ...PS(0.62, 0.52, 1.6),                    // nose shoulders
    ...PS(0.88, 0.24, 0.6), ...PS(0.86, 0.74, 0.2),                    // crease line at the cockpit
    ...PS(0.9, 0.24, -2.1), ...PS(0.84, 0.96, -1.75), ...PS(0.6, 1.0, -2.2), // high square tail
    ...PS(0.88, 0.26, -2.2),
  );
  const c = (z, x0, x1, y) => layX(cyl(R + 0.05, x1 - x0, { seg: 18 }).at(0, -(x1 - x0) / 2, 0)).at((x0 + x1) / 2, y, z);
  const well = (z, x0) => hull(c(z, x0, 1.3, R - DOWN - 0.05), c(z, x0, 1.3, R + UP)).sym('x');
  const cockpit = hull(...PS(0.4, 0.4, 0.9), ...PS(0.48, 0.4, -0.7), ...PS(0.4, 1.2, 0.9), ...PS(0.48, 1.2, -0.7));
  const tailSlot = hull(...PS(0.36, 0.55, -2.3), ...PS(0.36, 0.68, -2.3), ...PS(0.36, 0.55, -1.9), ...PS(0.36, 0.68, -1.9));
  const turbineBay = hull(...PS(0.3, 0.7, -0.85), ...PS(0.3, 1.3, -0.85), ...PS(0.3, 0.7, -2.4), ...PS(0.3, 1.3, -2.4));
  const body1 = body0.cut(well(axF, 0.6), well(axR, 0.58), cockpit, tailSlot, turbineBay);
  // a crease stripe: a thin slice along each flank at the crease line
  const creaseR = (g) => union(...S(1).map((s) => hull(P(s * 1.2, 0.62 - g, 1.4), P(s * 1.2, 0.74 + g, 1.4), P(s * 1.2, 0.62 - g, -1.2), P(s * 1.2, 0.86 + g, -1.2),
    P(s * 0.5, 0.62 - g, 1.4), P(s * 0.5, 0.74 + g, 1.4), P(s * 0.5, 0.62 - g, -1.2), P(s * 0.5, 0.86 + g, -1.2))));
  const crease_stripe = body1.keep(creaseR(0));
  const body = body1.cut(creaseR(GAP));

  const glossy = { finish: 'glossy', grad: [0.0, 0.45], smooth: 18, under: 0.3 };
  const trim = { swatch: 'iron_dark', finish: 'satin', grad: [0.2, 0.6], smooth: 18 };

  // angular fender blades over the front wheels
  const fender = (s) => hull(P(s * 0.66, 0.92, axF + 0.6), P(s * 1.08, 0.9, axF + 0.45), P(s * 1.1, 0.95, axF - 0.4), P(s * 0.7, 1.0, axF - 0.6),
    P(s * 0.66, 0.84, axF + 0.6), P(s * 1.08, 0.82, axF + 0.45), P(s * 1.1, 0.86, axF - 0.4), P(s * 0.7, 0.9, axF - 0.6));
  const fender_blades = union(fender(1), fender(-1));
  const fenderStrut = union(...S(1).map((s) => hull(P(s * 0.8, 0.5, axF - 0.45), P(s * 0.8, 0.88, axF - 0.45), P(s * 0.86, 0.5, axF - 0.55), P(s * 0.86, 0.88, axF - 0.55))));

  // faceted canopy
  const canopy = hull(...PS(0.36, 0.78, 0.85), ...PS(0.46, 0.92, -0.6), ...PS(0.2, 1.18, 0.1), ...PS(0.24, 1.16, -0.5), ...PS(0.12, 0.84, 1.1));
  const seat = box(0.48, 0.5, 0.14).rot(-14, 0, 0).at(0, 0.42, -0.4);
  const floor = box(1.5, 0.05, 3.9).at(0, 0.24, -0.1);

  // tail blades
  const blade = (s, h, rake) => hull(P(s * 0.66, 0.95, -1.4), P(s * 0.66, 0.95, -2.2), P(s * 0.72, 0.95 + h, -2.25 - rake), P(s * 0.72, 0.95 + h, -1.95 - rake),
    P(s * 0.6, 0.95, -1.4), P(s * 0.6, 0.95, -2.2), P(s * 0.66, 0.95 + h, -2.25 - rake), P(s * 0.66, 0.95 + h, -1.95 - rake));
  const tail_blades = o.blades === 'none' ? null : union(...S(1).map((s) => (o.blades === 'tall' ? blade(s, 0.62, 0.05) : blade(s, 0.4, 0.25))));

  // hexagonal turbine in its bay
  const TY = 1.0, TZ = -0.95, TL = 1.25;
  const along = (sh) => sh.rot(-90, 0, 0).at(0, TY, TZ);
  const turbine = along(lathe([[0.2, 0], [0.27, 0.02], [0.28, 0.1], [0.25, 0.16], [0.25, 0.8], [0.22, 1.0], [0.18, TL]], { seg: 6 }))
    .cut(along(cyl(0.2, 0.15, { seg: 6 }).at(0, -0.01, 0)), along(cyl(0.12, 0.2, { seg: 6 }).at(0, TL - 0.18, 0)));
  const turbine_band = along(lathe([[0.25, 0.45], [0.275, 0.46], [0.275, 0.64], [0.25, 0.65]], { seg: 6, closed: true }));
  const core = along(cyl(0.11, 0.03, { seg: 6 }).at(0, TL - 0.17, 0));
  const mount = union(...[-1.2, -1.8].map((z) => slab([[-0.22, 0], [0.22, 0], [0.08, 0.32], [-0.08, 0.32]], 0.12).at(0, 0.68, z)));

  const light_strip = hull(...PS(0.5, 0.33, 2.05), ...PS(0.1, 0.33, 2.42), ...PS(0.5, 0.37, 2.03), ...PS(0.1, 0.37, 2.4));
  const taillights = union(...S(1).map((s) => box(0.36, 0.06, 0.05).at(s * 0.6, 0.84, -2.22)));

  const wheel = (name, sx, z, wx) => {
    const out = (sh) => (sx > 0 ? sh : sh.mirror('x'));
    const tyre = layX(lathe([[R - 0.14, -tw / 2], [R - 0.03, -tw / 2], [R, -tw / 2 + 0.04], [R, tw / 2 - 0.04], [R - 0.03, tw / 2], [R - 0.14, tw / 2]], { seg: 22, closed: true }));
    const disc = layX(lathe([[0, -0.1], [R - 0.13, -0.1], [R - 0.13, 0.14], [0.14, 0.16], [0, 0.17]], { seg: 6 })).mirror('x').at(0.01, 0, 0);
    return [
      part(name, out(tyre).at(sx * wx, R, z), { swatch: 'black', finish: 'matte', grad: [0.3, 0.9], smooth: 60, under: 0.4,
        joint: { type: 'spin', pivot: [sx * wx, R, z], axis: [1, 0, 0] } }),
      part(name + '_disc', out(disc).at(sx * wx, R, z), { swatch: o.accent, ...glossy, rides: name }),
    ];
  };

  return [
    part('body_shell', body, { swatch: o.paint, ...glossy, paint: [{ swatch: 'black', where: (f) => f.y < 0.27 || (Math.abs(f.x) < 0.49 && f.y < 0.95 && f.z > -0.75 && f.z < 0.95) || (Math.abs(f.x) < 0.31 && f.z < -0.8 && f.y > 0.69) }] }),
    part('crease_stripe', crease_stripe, { swatch: o.accent, ...glossy }),
    part('fender_blades', fender_blades, { swatch: o.accent, ...glossy }),
    part('fender_struts', fenderStrut, trim),
    part('canopy', canopy, { swatch: 'white', finish: 'glass', smooth: 10 }),
    part('seat', seat, { swatch: 'grey', finish: 'satin' }),
    part('floor', floor, { swatch: 'iron_dark', grad: 'flat' }),
    ...(tail_blades ? [part('tail_blades', tail_blades, { swatch: o.accent, ...glossy })] : []),
    part('turbine', turbine, { swatch: 'steel', finish: 'metal', grad: [0.0, 0.5], smooth: 10 }),
    part('turbine_band', turbine_band, { swatch: o.accent, ...glossy }),
    part('turbine_mount', mount, trim),
    part('turbine_core', core, { swatch: 'orange', finish: 'glow', grad: 'flat' }),
    part('light_strip', light_strip, { swatch: 'glow_cyan', finish: 'glow', grad: 'flat' }),
    part('taillights', taillights, { swatch: 'crimson', finish: 'glow', grad: 'flat' }),
    ...wheel('wheel_front_left', 1, axF, wxF), ...wheel('wheel_front_right', -1, axF, wxF),
    ...wheel('wheel_rear_left', 1, axR, wxR), ...wheel('wheel_rear_right', -1, axR, wxR),
    anchor('driver_seat', [0, 0.36, -0.3]),
    anchor('gadget_front', [0, 0.6, 1.7]),
    anchor('gadget_top', [0, 1.22, -0.2]),
    anchor('gadget_rear', [0, 1.0, -2.25], { rot: [0, 180, 0] }),
    anchor('exhaust', [0, TY, TZ - TL - 0.02], { rot: [0, 180, 0] }),
    anchor('headlight_left', [0.35, 0.35, 2.15]),
    anchor('headlight_right', [-0.35, 0.35, 2.15]),
  ];
};
