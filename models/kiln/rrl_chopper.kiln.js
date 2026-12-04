/*
RRL CHOPPER — the Royale Racing League's camera helicopter for RacerRoyale. Smooth glossy toy style (not toon).
Faces +Z, +Y up, metres, stands on its skids at y = 0. About 11 m long with the rotor.

SUCCESS CHECKLIST
1. Side view: a plump bubble cabin, a slim tapering tail boom with a fin and a tail rotor, twin skids, a camera
   ball under the nose. Reads as a helicopter from the silhouette at thumbnail size.
2. Gloss white body, red belly stripe and tail fin, gold trim, tinted glass canopy, dark camera ball.
3. Main rotor and tail rotor are their own parts with spin joints (rotor about Y, tail rotor about X).
4. Anchors camera (the lens, looking +Z and down) and logo_left / logo_right on the flat tail fin.
5. Under 4,000 triangles, no ERROR lines, no shared surfaces.
*/
export const meta = { name: 'rrl_chopper', budget: 4000, origin: 'base', scaleClass: 'vehicle' };

export const states = {
  off: { spin: { rotor: 0, tail_rotor: 0 } },
  flying: { spin: { rotor: 6, tail_rotor: 18 } },
};

export default ({ box, cyl, sphere, capsule, lathe, slab, sweep, blob, union, part, anchor }) => {
  const G = { finish: 'glossy', grad: 'flat', smooth: 60 };
  const out = [];
  const SY = 0.18;                    // skid tube height
  const BY = 1.55;                    // cabin centre height

  // Cabin: one soft mass, fat at the front, narrowing into the boom.
  out.push(part('body', blob([
    { egg: [0, BY, 0.5, 1.05, 1.0, 1.75] },
    { egg: [0, BY + 0.1, -1.0, 0.85, 0.85, 1.2] },
    { pill: [[0, BY + 0.25, -1.6], [0, BY + 0.55, -6.2], 0.55, 0.2] },
  ], { smooth: 0.35, tris: 1400 }), { swatch: 'white', ...G }));
  out.push(part('canopy', sphere(1.0, { seg: 18 }).scale(0.98, 0.86, 1.15).at(0, BY + 0.28, 1.15), { swatch: 'navy', finish: 'glass', grad: 'flat' }));
  out.push(part('belly_stripe', box(2.18, 0.34, 2.9, { round: 0.15 }).at(0, BY - 0.62, -0.2), { swatch: 'red', ...G }));
  out.push(part('trim', box(2.2, 0.1, 2.6, { round: 0.05 }).at(0, BY - 0.24, -0.2), { swatch: 'gold', finish: 'polished', grad: 'flat' }));
  // Engine hump and mast.
  out.push(part('engine', box(1.0, 0.55, 2.0, { round: 0.25 }).at(0, BY + 0.78, -0.6), { swatch: 'white', ...G }));
  out.push(part('mast', cyl(0.12, 0.6, { seg: 10 }).at(0, BY + 1.25, -0.4), { swatch: 'iron_dark', grad: 'flat', finish: 'satin' }));
  // Tail fin (flat, for the logo) and small stabiliser.
  out.push(part('tail_fin', slab([[0.3, 0], [-0.7, 0], [-1.1, 1.55], [-0.4, 1.6]], 0.14, { bevel: 0.04 }).rot(0, -90, 0).at(0, BY + 0.45, -5.4), { swatch: 'red', ...G, smooth: 30 }));
  out.push(part('stabiliser', box(1.8, 0.1, 0.5, { round: 0.04 }).at(0, BY + 0.38, -5.2), { swatch: 'red', ...G, smooth: 30 }));
  // Skids and struts.
  const skid = (sx) => union(
    sweep([[sx * 0.85, SY, -1.6], [sx * 0.85, SY, 1.6], [sx * 0.85, SY + 0.35, 2.1]], { profile: 0.07, sides: 8 }),
    cyl(0.055, 0.85, { seg: 8 }).rot(0, 0, sx * 18).at(sx * 0.72, SY, 0.9),
    cyl(0.055, 0.85, { seg: 8 }).rot(0, 0, sx * 18).at(sx * 0.72, SY, -0.9),
  );
  out.push(part('skids', union(skid(1), skid(-1)), { swatch: 'iron_dark', grad: 'flat', finish: 'satin' }));
  // Camera ball under the nose.
  out.push(part('camera_mount', cyl(0.12, 0.25, { seg: 8 }).at(0, BY - 1.05, 1.55), { swatch: 'iron_dark', grad: 'flat' }));
  out.push(part('camera_ball', sphere(0.32, { seg: 14 }).at(0, BY - 1.1, 1.6), { swatch: 'black', finish: 'glossy', grad: 'flat' }));
  out.push(part('lens', cyl(0.13, 0.08, { seg: 12 }).rot(90, 0, 0).at(0, BY - 1.13, 1.88), { swatch: 'glow_cyan', finish: 'glow', grad: 'flat' }));
  // Rotors.
  const blade = (deg) => box(0.32, 0.06, 5.2, { round: 0.02 }).at(0, 0, 2.7).rot(0, deg, 0);
  out.push(part('rotor', union(blade(0), blade(90), blade(180), blade(270), cyl(0.24, 0.22, { seg: 10 }).at(0, -0.12, 0)).at(0, BY + 1.85, -0.4),
    { swatch: 'iron_dark', grad: 'flat', finish: 'satin', joint: { type: 'spin', pivot: [0, BY + 1.85, -0.4], axis: [0, 1, 0] } }));
  const tblade = (deg) => box(0.05, 0.16, 0.75).at(0, 0, 0.38).rot(deg, 0, 0);
  out.push(part('tail_rotor', union(tblade(0), tblade(180)).at(0.18, BY + 0.95, -6.25),
    { swatch: 'iron_dark', grad: 'flat', finish: 'satin', joint: { type: 'spin', pivot: [0.18, BY + 0.95, -6.25], axis: [1, 0, 0] } }));

  out.push(anchor('camera', [0, BY - 1.13, 1.95], { rot: [20, 0, 0] }));
  out.push(anchor('rotor_hub', [0, BY + 1.85, -0.4]));
  out.push(anchor('logo_left', [0.08, BY + 1.2, -6.4], { rot: [0, 90, 0] }));
  out.push(anchor('logo_right', [-0.08, BY + 1.2, -6.4], { rot: [0, -90, 0] }));
  return out;
};
