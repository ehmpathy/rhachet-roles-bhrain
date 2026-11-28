/**
 * .what = whether a relative path climbs above the root it is named from
 * .why = a record that names `../x` reads `gone` on every other clone, so the writer refuses it
 * .note = a walk of the segments, since a join from a root clamps `..` and hides the climb
 */
export const isPathOutsideRoot = (input: { path: string }): boolean => {
  const segments = input.path.split(/[\\/]/);
  const depthLowest = segments.reduce(
    (acc, segment) => {
      const depth =
        segment === '..'
          ? acc.depth - 1
          : segment === '.' || segment === ''
            ? acc.depth
            : acc.depth + 1;
      return { depth, lowest: Math.min(acc.lowest, depth) };
    },
    { depth: 0, lowest: 0 },
  ).lowest;
  return depthLowest < 0;
};
