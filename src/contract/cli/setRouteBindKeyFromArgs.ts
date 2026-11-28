/**
 * .what = sets ROUTE_BIND_KEY for this process from a `--bind-key <slug>` flag
 * .why = a second driver under one seat names its key per call (#872). every bind read below
 *        the cli edge (the stone verbs, route.drive, the stack, a review it summons) defaults its
 *        caller from the env, so one write at the edge reaches all of them, with no context
 *        threaded through each call
 *
 * .note = deliberate mutation of process.env, at the cli edge alone, before any read; a flag
 *         outranks an inherited ROUTE_BIND_KEY
 * .note = the key's shape is checked where it is read (getRouteBindByBranch), so a bad key is
 *         refused there with one message, flag or env alike
 */
export const setRouteBindKeyFromArgs = (input: {
  options: Record<string, string | undefined>;
}): void => {
  const bindKey = input.options['bind-key'];
  if (!bindKey) return;
  process.env.ROUTE_BIND_KEY = bindKey;
};
