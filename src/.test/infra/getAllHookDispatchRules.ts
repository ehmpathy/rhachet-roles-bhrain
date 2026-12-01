import { readFileSync } from 'fs';
import { MalfunctionError } from 'helpful-errors';

import { isErrorOfAbsence } from '@src/utils/fs/isErrorOfAbsence';

/**
 * .what = the rules of a rhachet hook dispatch manifest, each with its event, matcher, timeout,
 *         author, and command
 * .why = rhachet >=1.54 moves each role hook out of the claude settings file and into this
 *        manifest, behind one dispatcher entry per event; a clamp that reads a role hook's site,
 *        author, or timeout must read it here
 *
 * .note = a v1 rule is one line of ten `\x1f` fields, as `rhachet/bin/hooks.dispatch.sh` reads
 *         them: event, matcher, timeout seconds, author, kind, path, frame, args, command, when.
 *         `when` is often empty, so the command is read by its position, never as the last
 *         field; a `#` line is a comment
 * .note = an absent manifest yields null, so a caller can name the fix rather than meet ENOENT
 */
export const getAllHookDispatchRules = (input: {
  manifestPath: string;
}): {
  event: string;
  matcher: string;
  timeoutSeconds: number;
  author: string;
  command: string;
}[] | null => {
  const text = (() => {
    try {
      return readFileSync(input.manifestPath, 'utf-8');
    } catch (error) {
      if (isErrorOfAbsence({ error })) return null;
      throw error;
    }
  })();
  if (text === null) return null;
  return text
    .split('\n')
    .filter((line) => line.length > 0 && !line.startsWith('#'))
    .map((line) => asHookDispatchRuleOfLine({ line }));
};

/**
 * .what = one manifest line as a rule; a torn line fails loud, never a NaN timeout
 */
const asHookDispatchRuleOfLine = (input: {
  line: string;
}): {
  event: string;
  matcher: string;
  timeoutSeconds: number;
  author: string;
  command: string;
} => {
  const fields = input.line.split('\x1f');
  const timeoutSeconds = Number(fields[2]);
  if (fields.length < 9 || !Number.isFinite(timeoutSeconds))
    throw new MalfunctionError('a hook dispatch manifest line is torn', {
      line: input.line,
      fields: fields.length,
      hint: 'rerun rhx init so rhachet rewrites the manifest; a v1 rule holds ten \\x1f fields',
    });
  return {
    event: fields[0] ?? '',
    matcher: fields[1] ?? '',
    timeoutSeconds,
    author: fields[3] ?? '',
    command: fields[8] ?? '',
  };
};
