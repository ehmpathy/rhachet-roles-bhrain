import { ConstraintError } from 'helpful-errors';

import { asConstraintErrorHeader } from './asConstraintErrorHeader';

/**
 * .what = the stderr of a flag-parse refusal: a typo flag, a stray word, a bare valued flag
 * .why = a parse refusal and a state refusal of one command both exit 2, so both render through
 *        the one ConstraintError header `asCliFaultOfError` uses; a caller reads one shape, with
 *        its fix under `hint:`, whichever kind of slip they made
 * .note = hint null → the fix is the skill's own `--help`
 */
export const asCliParseRefusal = (input: {
  skill: string;
  fault: string;
  hint: string | null;
}): string =>
  `${asConstraintErrorHeader({
    error: new ConstraintError(`${input.skill}: ${input.fault}`, {
      hint: input.hint ?? `see every flag with: rhx ${input.skill} --help`,
    }),
  })}\n`;
