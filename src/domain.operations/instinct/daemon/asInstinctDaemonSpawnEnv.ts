/**
 * .what = the env a spawned daemon runs under: the presser's env, minus its clone identity
 * .why = one daemon serves every seat on the machine, yet it is spawned by whichever seat pressed
 *        first; that seat's `RHACHET_CLONE_*` keys would ride every say and ask the daemon makes
 *        for its whole life, so the daemon speaks as no clone, and each say names its target
 */
export const asInstinctDaemonSpawnEnv = (input: {
  env: NodeJS.ProcessEnv;
  home: string | null;
  marker: { key: string; value: string };
}): NodeJS.ProcessEnv => ({
  ...Object.fromEntries(
    Object.entries(input.env).filter(
      ([key]) => !key.startsWith('RHACHET_CLONE_'),
    ),
  ),
  ...(input.home ? { HOME: input.home } : {}),
  [input.marker.key]: input.marker.value,
});
