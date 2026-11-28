import { BadRequestError, MalfunctionError } from 'helpful-errors';

import { asConstraintErrorHeader } from './asConstraintErrorHeader';
import { asHelpfulMessageParts } from './asHelpfulMessageParts';

/**
 * .what = the stderr text and exit code of a caught cli error, or null for an error of no
 *         known class
 * .why = one render for every cli: a caller-fix error reads `✋ ConstraintError:` with its
 *        address and `hint:` at exit 2; a system fault reads `💥 MalfunctionError:` with its
 *        hint at exit 1 (rule.require.qualified-error-headers). neither leaks a stack or the
 *        raw json bag. an error of no known class is a defect, so the caller rethrows it
 *
 * .note = a malfunction keeps only its hint, never its bag: the bag of a system fault is
 *         debug context, and it rides in the trail, not the human's frame
 */
export const asCliFaultOfError = (input: {
  error: unknown;
}): { stderr: string; exitCode: 1 | 2 } | null => {
  if (input.error instanceof BadRequestError)
    return {
      stderr: `${asConstraintErrorHeader({ error: input.error })}\n`,
      exitCode: 2,
    };
  if (!(input.error instanceof MalfunctionError)) return null;
  const parts = asHelpfulMessageParts({
    message: input.error.message.replace(/^💥 MalfunctionError: /, ''),
  });
  const hintBlock = parts.hint ? `\n\nhint: ${parts.hint}` : '';
  return {
    stderr: `💥 MalfunctionError: ${parts.headline}${hintBlock}\n`,
    exitCode: 1,
  };
};
