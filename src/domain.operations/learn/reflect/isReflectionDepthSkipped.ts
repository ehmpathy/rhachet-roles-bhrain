import type { Reflection } from './Reflection';

/**
 * .what = whether a depth would skip the one before it
 * .why = depths go in order, each on the last answer; depth n needs depth n-1 already recorded
 */
export const isReflectionDepthSkipped = (input: {
  reflection: Reflection;
  n: number;
}): boolean =>
  input.n > 1 &&
  !input.reflection.depths.some((depth) => depth.n === input.n - 1);
