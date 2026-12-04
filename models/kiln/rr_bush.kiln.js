/*
RacerRoyale forest bush. About 2.0 x 1.3 x 2.0 m, stands on y = 0.
Our design: a rounded, lumpy leafy bush of five soft masses melted into one, sitting on the ground with
a darker skirt underneath and sunlit tops. Smooth glossy style.

SUCCESS CHECKLIST
1. Reads as a soft round shrub, not a ball: a lumpy outline of several masses.
2. One blob, one material. 200 to 400 tris.
*/
export const meta = { name: 'rr_bush', budget: 400, origin: 'base', scaleClass: 'prop' };

export default ({ blob, box, part }) => {
  const b = blob([
    { egg: [0.0, 0.66, 0.0, 0.7, 0.6, 0.7] },
    { egg: [-0.5, 0.42, 0.25, 0.5, 0.45, 0.5] },
    { egg: [0.5, 0.4, -0.15, 0.52, 0.44, 0.5] },
    { egg: [0.1, 0.36, 0.55, 0.45, 0.4, 0.42] },
    { egg: [-0.1, 0.36, -0.55, 0.47, 0.4, 0.45] },
  ], { smooth: 0.16, tris: 320 }).cut(box(3, 1, 3).at(0, -1, 0));
  return [part('bush', b, { swatch: 'leaf', grad: [0.2, 0.95], smooth: 80, under: 0.7, paint: [{ swatch: 'leaf_dark', where: (f) => f.ny < -0.65 }] })];
};
