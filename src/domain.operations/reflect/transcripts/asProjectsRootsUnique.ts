/**
 * .what = one entry per projects root, the first that names it kept
 * .why = an actor's dir set as `$CLAUDE_CONFIG_DIR` is found twice, once per source; the actor
 *        entry comes first, so the root keeps its actor name rather than `human`
 */
export const asProjectsRootsUnique = (input: {
  owned: { actor: string; root: string }[];
}): { actor: string; root: string }[] =>
  input.owned.filter(
    (owned, index) =>
      input.owned.findIndex((other) => other.root === owned.root) === index,
  );
