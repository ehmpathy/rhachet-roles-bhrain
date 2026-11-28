/**
 * .what = the soft spawns of one stop, split: the slugs whose child spawned, and the faults of the rest
 * .why = the stop reports what it started and names what it could not, as two plain lists
 */
export const asInstinctSoftSpawnsSettled = (input: {
  spawns: Array<{ slug: string; fault: string | null }>;
}): {
  spawned: string[];
  faults: Array<{ slug: string; fault: string }>;
} => ({
  spawned: input.spawns
    .filter((one) => one.fault === null)
    .map((one) => one.slug),
  faults: input.spawns.flatMap((one) =>
    one.fault === null ? [] : [{ slug: one.slug, fault: one.fault }],
  ),
});
