import type { Reflection } from './Reflection';

/**
 * .what = whether a wide would skip the one before it
 * .why = wides go in order; wide k needs wide k-1 already recorded
 */
export const isReflectionWideSkipped = (input: {
  reflection: Reflection;
  k: number;
}): boolean =>
  input.k > 1 && !input.reflection.wides.some((wide) => wide.k === input.k - 1);
