/**
 * .what = the order of two dotted versions: -1, 0, or 1
 * .why = a handoff goes only up, so the doorbell must tell an upgrade from a downgrade
 *
 * .note = numeric per segment; a prerelease tail (`-rc.1`) sorts by its numeric prefix only, since
 *         bhrain ships plain `major.minor.patch`
 */
export const asVersionOrder = (input: { a: string; b: string }): -1 | 0 | 1 => {
  const parts = (version: string) =>
    version.split('.').map((part) => Number.parseInt(part, 10) || 0);
  const a = parts(input.a);
  const b = parts(input.b);
  const length = Math.max(a.length, b.length);
  const differ = [...Array(length).keys()].find(
    (index) => (a[index] ?? 0) !== (b[index] ?? 0),
  );
  if (differ === undefined) return 0;
  return (a[differ] ?? 0) < (b[differ] ?? 0) ? -1 : 1;
};
