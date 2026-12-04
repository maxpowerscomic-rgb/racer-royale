/*
RRL BLIMP — the Royale Racing League's broadcast airship for RacerRoyale. Smooth glossy toy style (not toon).
Faces +Z (nose), +Y up, metres. Built at 40 m long (landmark stand-in; a real airship is ~75 m).

SUCCESS CHECKLIST
1. Side view: a fat, friendly cigar envelope (length about 3.1x its diameter), a rounded nose, a tail that tapers
   to a point, four cruciform fins, a small gondola slung underneath with two engine pods.
2. Gloss white envelope with red nose cap and a red belly-to-tail band; gold trim ring; fins red with white tips.
3. A big dark screen frame on each flank (the game puts the live race picture inside it): flat, proud of the hull,
   anchors screen_left (+X) and screen_right (-X) at the centre of each frame's face, facing outward.
4. Fin faces are flat so the game can lay the RRL logo on them: anchors fin_logo_left / fin_logo_right.
5. Under 6,000 triangles, no ERROR lines, no shared surfaces.
*/
export const meta = { name: 'rrl_blimp', budget: 6000, origin: 'base', scaleClass: 'landmark', realSize: 75 };

export default ({ box, cyl, sphere, lathe, slab, union, part, anchor }) => {
  const L = 40, R = 6.4, CY = 10.3;                                  // length, max radius, axis height
  const G = { finish: 'glossy', grad: 'flat', smooth: 60 };
  // Envelope profile from tail (y=-20) to nose (y=+20): radius by position. Fat front, long taper to the tail.
  const prof = [[0.0, -20], [0.9, -19.4], [2.2, -17.8], [3.6, -15.2], [4.9, -11.6], [5.8, -7.4], [6.3, -3], [R, 1.5],
    [6.2, 6.5], [5.6, 10.8], [4.6, 14.2], [3.2, 16.9], [1.7, 18.8], [0.0, 19.8]];
  const hullProf = [...prof.filter(([, y]) => y < 17.2), [2.95, 17.2], [0, 16.9]];   // the nose cap carries on from 17.2
  const along = (s) => s.rot(90, 0, 0).at(0, CY, 0);             // lathe axis (Y) laid along +Z
  const envelope = along(lathe(hullProf, { seg: 24 }));
  // Profile radius at a given y, for fitting rings and fins.
  const rAt = (y) => {
    for (let i = 1; i < prof.length; i++) if (y <= prof[i][1]) {
      const [r0, y0] = prof[i - 1], [r1, y1] = prof[i];
      return r0 + ((r1 - r0) * (y - y0)) / (y1 - y0);
    }
    return 0;
  };
  const ring = (y0, y1, out) => along(lathe([[rAt(y0) + out, y0], [rAt((y0 + y1) / 2) + out, (y0 + y1) / 2], [rAt(y1) + out, y1],
    [rAt(y1) - 0.4, y1], [rAt(y0) - 0.4, y0]], { seg: 24, closed: true }));

  const out = [];
  out.push(part('envelope', envelope, { swatch: 'white', ...G, under: 0.35 }));
  // Nose cap: the front 2.6 m in red, a hair proud of the envelope.
  out.push(part('nose_cap', along(lathe([[0, 16.6], [rAt(16.9) + 0.16, 16.9], [rAt(17.9) + 0.14, 17.9], [rAt(18.8) + 0.1, 18.8], [0, 19.9]], { seg: 24 })), { swatch: 'red', ...G }));
  out.push(part('band_front', ring(12.4, 13.6, 0.18), { swatch: 'red', ...G }));
  out.push(part('trim_gold', ring(11.65, 12.05, 0.24), { swatch: 'gold', finish: 'polished', grad: 'flat', smooth: 60 }));
  out.push(part('band_tail', ring(-14.6, -12.2, 0.18), { swatch: 'red', ...G }));

  // Four cruciform fins at the tail: flat slabs whose root follows the hull (the RRL logo goes on the vertical ones).
  // Outline in (distance aft of z0, distance out from the axis); slab() lies in XY, turned so X runs aft and Z is thickness.
  const z0 = -12.3;
  const finPts = [[0, rAt(z0) - 0.5], [3.5, rAt(z0 - 3.5) - 0.5], [6.6, rAt(z0 - 6.6) - 0.3], [7.0, 9.6], [5.4, 10.2], [1.6, 10.2]];
  const tipPts = [[1.1, 8.6], [6.95, 8.6], [7.05, 9.62], [5.4, 10.26], [1.58, 10.26]];
  const finShape = (pts, t, bevel) => slab(pts.map(([d, r]) => [-d, r]), t, { bevel }).rot(0, -90, 0).at(0, 0, z0);
  const cross = (s) => union(...[0, 90, 180, 270].map((deg) => s.rot(0, 0, deg))).at(0, CY, 0);
  out.push(part('fins', cross(finShape(finPts, 0.36, 0.1)), { swatch: 'red', ...G, smooth: 30 }));
  out.push(part('fin_tips', cross(finShape(tipPts, 0.44, 0.06)), { swatch: 'white', ...G, smooth: 30 }));
  const finBase = z0, rootR = 3.9;

  // Gondola under the belly, a little forward of centre, with dark window strip and two engine pods.
  const GZ = 3.5, GY = CY - R - 0.6;
  const gondola = union(
    box(2.6, 2.0, 7.0, { round: 0.8 }).at(0, GY - 1.0, GZ),
    sphere(1.25, { seg: 14 }).scale(1.02, 0.78, 1.3).at(0, GY - 0.05, GZ + 3.4),
  );
  out.push(part('gondola', gondola, { swatch: 'white', ...G }));
  out.push(part('gondola_windows', box(2.7, 0.55, 5.2, { round: 0.2 }).at(0, GY - 0.65, GZ + 0.6), { swatch: 'navy', finish: 'glass', grad: 'flat' }));
  out.push(part('pylon', box(1.2, 1.4, 4.2, { round: 0.3 }).at(0, GY + 0.1, GZ), { swatch: 'white', ...G }));
  const pod = (sx) => union(
    cyl(0.7, 2.6, { seg: 14, round: 0.25 }).rot(90, 0, 0).at(sx * 2.9, GY - 0.9, GZ - 1.6),
    box(1.6, 0.35, 0.9).at(sx * 2.0, GY - 1.05, GZ - 0.4),
  );
  out.push(part('engine_pods', union(pod(1), pod(-1)), { swatch: 'red', ...G }));
  out.push(part('props', union(
    cyl(1.05, 0.08, { seg: 16 }).rot(90, 0, 0).at(2.9, GY - 0.9, GZ - 1.72),
    cyl(1.05, 0.08, { seg: 16 }).rot(90, 0, 0).at(-2.9, GY - 0.9, GZ - 1.72),
  ), { swatch: 'iron_dark', grad: 'flat', finish: 'satin' }));

  // Screen frames on both flanks: flat dark bezel standing proud of the hull, back block sunk into it.
  const SW = 15, SH = 7.6, SZ = 0.4, SX = R + 0.55;
  const frame = (sx) => union(
    box(0.7, SH + 1.2, SW + 1.2, { round: 0.25 }).at(sx * SX, CY - (SH + 1.2) / 2 + 0.6, SZ),
    box(3.0, SH * 0.7, SW * 0.82).at(sx * (SX - 1.7), CY - SH * 0.35 + 0.6, SZ),
  );
  out.push(part('screen_frames', union(frame(1), frame(-1)), { swatch: 'black', grad: 'flat', finish: 'satin', smooth: 30 }));
  // Gold top strip over each frame (the game lays "RRL LIVE" over it).
  out.push(part('screen_header', union(
    box(0.5, 1.2, 8.0, { round: 0.15 }).at(1 * (SX + 0.1), CY + SH / 2 + 0.75, SZ),
    box(0.5, 1.2, 8.0, { round: 0.15 }).at(-1 * (SX + 0.1), CY + SH / 2 + 0.75, SZ),
  ), { swatch: 'gold', finish: 'polished', grad: 'flat', smooth: 30 }));

  const face = SX + 0.35 + 0.01;
  out.push(anchor('screen_left', [face, CY + 0.6, SZ], { rot: [0, 90, 0] }));
  out.push(anchor('screen_right', [-face, CY + 0.6, SZ], { rot: [0, -90, 0] }));
  out.push(anchor('header_left', [SX + 0.36, CY + SH / 2 + 1.35, SZ], { rot: [0, 90, 0] }));
  out.push(anchor('header_right', [-(SX + 0.36), CY + SH / 2 + 1.35, SZ], { rot: [0, -90, 0] }));
  out.push(anchor('fin_logo_left', [0.19, CY + rootR + 2.6, finBase - 3.0], { rot: [0, 90, 0] }));
  out.push(anchor('fin_logo_right', [-0.19, CY + rootR + 2.6, finBase - 3.0], { rot: [0, -90, 0] }));
  return out;
};
