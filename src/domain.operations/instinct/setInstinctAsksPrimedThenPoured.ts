/**
 * .what = ask the first slug alone, then pour the rest at once, and settle every ask
 * .why = the first ask writes the shared judge prefix to the cache, so the pour behind it reads
 *        that prefix (rule.require.prime-the-shared-prefix-before-a-pour). the prime is a cache
 *        warm, never a gate: a prime that faults still lets the pour run
 *        (rule.forbid.cold-pour-of-a-shared-prefix)
 * .note = each ask records its own fault in its trail, so a settled rejection here hides naught;
 *         the caller reads the settled results to count what landed
 */
export const setInstinctAsksPrimedThenPoured = async <T>(input: {
  slugs: [string, ...string[]];
  ask: (input: { slug: string }) => Promise<T>;
}): Promise<PromiseSettledResult<T>[]> => {
  // prime: the first ask alone, settled so its fault cannot skip the pour
  const [slugFirst, ...slugsRest] = input.slugs;
  const settledPrime = await Promise.allSettled([
    input.ask({ slug: slugFirst }),
  ]);

  // pour: the rest at once, behind the warm prefix
  const settledPour = await Promise.allSettled(
    slugsRest.map((slug) => input.ask({ slug })),
  );
  return [...settledPrime, ...settledPour];
};
