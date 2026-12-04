/*
Ejector seat for RacerRoyale: a racing bucket seat bolted to a small rocket sled, with four bell
nozzles underneath that fire it out of a wrecked car. The `driver` asset sits in it. Faces +Z.

SUCCESS CHECKLIST
1. Reads as a racing bucket seat from the side: low cushion, tall reclined back with head wings, deep
   side bolsters.
2. A steel sled tray under the seat with two skid rails, and four dark bell nozzles pointing down.
3. Charcoal seat shell, red cushion inserts, steel sled, dark iron nozzles with hollow mouths.
4. About 1.5k triangles, no ERROR lines.
5. Anchors: `driver` (where the driver's `seat` anchor goes), `chute` (where the parachute risers
   attach, behind the shoulders), `thrust` (centre of the nozzle mouths).
*/
export const meta = { name: 'eject_seat', budget: 1600, origin: 'base', scaleClass: 'prop' };

export default ({ box, lathe, cone, cyl, union, part, anchor }) => {
  const R = (w, h, d, r) => box(w, h, d, { round: r });
  const LEAN = -11;   // the back leans towards -Z

  // seat shell: pan, reclined back, side bolsters and head wings
  const pan = R(0.56, 0.1, 0.56, 0.04).at(0, 0.26, -0.01);
  const back = R(0.56, 0.86, 0.09, 0.04).rot(LEAN, 0, 0).at(0, 0.3, -0.25);
  const bolsters = R(0.085, 0.17, 0.5, 0.035).at(0.255, 0.3, 0.0).sym('x');
  const wings = R(0.085, 0.42, 0.16, 0.035).rot(LEAN, 0, 0).at(0.255, 0.36, -0.2).sym('x');
  const headWings = R(0.07, 0.24, 0.17, 0.03).rot(LEAN, 0, 0).at(0.205, 0.9, -0.32).sym('x');
  const shell = union(pan, back, bolsters, wings, headWings);

  // red cushion inserts, standing a few mm proud of the shell
  const cushion = R(0.4, 0.06, 0.46, 0.028).at(0, 0.335, 0.01);
  const backPad = R(0.38, 0.58, 0.05, 0.022).rot(LEAN, 0, 0).at(0, 0.4, -0.195);
  const headPad = box(0.26, 0.17, 0.05).rot(LEAN, 0, 0).at(0, 0.93, -0.29);
  const pads = union(cushion, backPad, headPad);

  // sled: tray, skid rails on short posts
  const tray = box(0.66, 0.06, 0.74).at(0, 0.2, -0.04);
  const rails = cyl(0.028, 0.84, { seg: 6 }).rot(90, 0, 0).at(0.33, 0.095, -0.46).sym('x');
  const posts = box(0.045, 0.14, 0.045).at(0.33, 0.09, 0.2).sym('x').add(box(0.045, 0.14, 0.045).at(0.33, 0.09, -0.28).sym('x'));
  const sled = union(tray, rails, posts);

  // rocket pack under the tray, four bell nozzles with hollow mouths
  const pack = cyl(0.2, 0.08, { seg: 12 }).scale(1, 1, 0.9).at(0, 0.13, -0.04);
  const bell = lathe([[0.045, 0.2], [0.05, 0.15], [0.07, 0.07], [0.088, 0.0]], { seg: 10 }).cut(cone(0.07, 0.12, { seg: 10 }).at(0, -0.005, 0));
  const NZ = [[0.13, 0.08], [-0.13, 0.08], [0.13, -0.16], [-0.13, -0.16]];
  const nozzles = union(...NZ.map(([x, z]) => bell.at(x, 0, z)));

  return [
    part('seat_shell', shell, { swatch: 'black', grad: [0.1, 0.7], smooth: 40, finish: 'satin' }),
    part('cushions', pads, { swatch: 'red', grad: [0.05, 0.6], smooth: 40, finish: 'satin' }),
    part('sled', sled, { swatch: 'steel', grad: [0, 0.5], smooth: 40, finish: 'metal' }),
    part('rocket_pack', union(pack, nozzles), { swatch: 'iron_dark', grad: [0, 0.6], smooth: 46, finish: 'metal' }),
    anchor('driver', [0, 0.38, -0.07]),
    anchor('chute', [0, 1.06, -0.36]),
    anchor('thrust', [0, 0, -0.04]),
  ];
};
