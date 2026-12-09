import { BadRequestError } from 'helpful-errors';

/**
 * .what = checks a goal slug is safe to name a file in the goal store
 * .why = a slug with a path separator escapes the store, and an empty slug names no goal
 */
export const asGoalSlug = (input: { value: string }): string => {
  if (!input.value.trim() || /[/\\]/.test(input.value))
    throw new BadRequestError(`unrecognized slug: '${input.value}'`, {
      hint: 'a slug is a short name with no slash',
    });
  return input.value;
};
