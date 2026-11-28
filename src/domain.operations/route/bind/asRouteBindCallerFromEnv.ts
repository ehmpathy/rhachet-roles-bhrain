/**
 * .what = who reads or writes a route bind: the clone's seat, and the driver key under it
 * .why = the bind is per clone (#871) and per driver (#872); one shape, derived once at the
 *        cli edge, passed to every bind operation, so no inner operation reads the env
 */
export interface RouteBindCaller {
  /**
   * .what = the seat of this clone; null for a human shell
   */
  seat: string | null;

  /**
   * .what = the driver key under the seat (`--bind-key`, `ROUTE_BIND_KEY`); null when unset
   */
  key: string | null;

  /**
   * .what = false when a key was given that is not one file name segment
   * .why = an invalid key is refused on bind, and a read finds no pin for it — never the
   *        seat's pin, never a path outside `.route/.seats`
   */
  keyValid: boolean;
}

/**
 * .what = the seat shape: one file name segment, never a path
 */
const PATTERN_OF_SEAT = /^[A-Za-z0-9_-][A-Za-z0-9._-]*$/;

/**
 * .what = the key shape: 1 to 64 of [A-Za-z0-9_-], one file name segment of the pin
 */
export const PATTERN_OF_BIND_KEY = /^[A-Za-z0-9_-]{1,64}$/;

/**
 * .what = the bind caller named by an env
 * .why = the one place the bind reads the env; the bash bind read (`route.bind.read.sh`)
 *        derives the same seat and key by the same rule
 *
 * .note = seat = `ROUTE_OWNER_SEAT` when set (set and empty = no seat), else `ROUTEWORK_SEAT`,
 *         else the first `-` segment of `RHACHET_CLONE_SERIAL` (rhachet mints it per spawn).
 *         a seat of any other shape is no seat
 * .note = key = `ROUTE_BIND_KEY`; unset or empty = no key
 */
export const asRouteBindCallerFromEnv = (input: {
  env: NodeJS.ProcessEnv;
}): RouteBindCaller => {
  // derive the seat
  const seatRaw =
    input.env.ROUTE_OWNER_SEAT !== undefined
      ? input.env.ROUTE_OWNER_SEAT
      : input.env.ROUTEWORK_SEAT ||
        (input.env.RHACHET_CLONE_SERIAL ?? '').split('-')[0];
  const seat = seatRaw && PATTERN_OF_SEAT.test(seatRaw) ? seatRaw : null;

  // derive the key
  const key = input.env.ROUTE_BIND_KEY || null;
  const keyValid = key === null || PATTERN_OF_BIND_KEY.test(key);
  return { seat, key, keyValid };
};
