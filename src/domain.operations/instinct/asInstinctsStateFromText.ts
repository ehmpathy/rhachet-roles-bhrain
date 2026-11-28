import { ConstraintError } from 'helpful-errors';
import { z } from 'zod';

/**
 * .what = the toggle state of every instinct, by role then slug
 * .why = the run reads it before any ask, so a disabled instinct costs zero asks
 *
 * .note = an absent role or slug reads `disabled`: no repo pays for an ask until it enables one
 */
export type InstinctToggle = 'enabled' | 'disabled';
export type InstinctsState = Record<string, Record<string, InstinctToggle>>;

const SCHEMA = z.record(
  z.string(),
  z.record(z.string(), z.enum(['enabled', 'disabled'])),
);

/**
 * .what = parse the state file's text, or an empty state when the file is absent
 * .why = a malformed file fails loud with its fix, never reads as all disabled in silence
 */
export const asInstinctsStateFromText = (input: {
  text: string | null;
  pathShown: string;
}): InstinctsState => {
  if (input.text === null || input.text.trim() === '') return {};

  // parse the json
  const parsed = (() => {
    try {
      return { ok: true as const, value: JSON.parse(input.text) as unknown };
    } catch (error) {
      if (!(error instanceof SyntaxError)) throw error;
      return { ok: false as const, reason: error.message };
    }
  })();
  if (!parsed.ok)
    throw new ConstraintError(
      'the instinct state file does not parse as json',
      {
        path: input.pathShown,
        reason: parsed.reason,
        hint: `repair it, or remove it and run: rhx instinct.of --role <role> set --as enabled`,
      },
    );

  // check the shape
  const shaped = SCHEMA.safeParse(parsed.value);
  if (!shaped.success)
    throw new ConstraintError(
      'the instinct state file holds a shape instinct.of cannot read',
      {
        path: input.pathShown,
        expected: '{ "<role>": { "<slug>": "enabled" | "disabled" } }',
        hint: `repair it, or remove it and run: rhx instinct.of --role <role> set --as enabled`,
      },
    );
  return shaped.data;
};
