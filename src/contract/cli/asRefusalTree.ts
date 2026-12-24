import { BadRequestError, ConstraintError } from 'helpful-errors';

import { asHelpfulMessageParts } from './asHelpfulMessageParts';

/**
 * .what = renders a caught fault as one treestruct frame: a class header, a leaf per fact, a fix
 * .why = a refusal a human reads is a tree, like the peer surfaces (rule.require.stdout-is-treestruct).
 *        the raw metadata bag helpful-errors appends is parted into one `key: value` leaf per
 *        field, and the `hint` closes the frame as the `fix:` leaf, so the fix is the last line
 *
 * .note = a caller fault (`ConstraintError`, `BadRequestError`) reads `✋ ConstraintError:` and a
 *         system fault reads `💥 MalfunctionError:`; the lead helpful-errors wrote into the
 *         message is stripped so the class reads once
 */
export const asRefusalTree = (input: { error: Error }): string => {
  const isCaller =
    input.error instanceof ConstraintError ||
    input.error instanceof BadRequestError;
  const header = isCaller ? '✋ ConstraintError:' : '💥 MalfunctionError:';

  // strip the lead the message already holds, then part off the bag
  const bare = input.error.message.replace(
    /^(?:BadRequestError: |✋\s*ConstraintError: |💥\s*MalfunctionError: )/,
    '',
  );
  const parts = asHelpfulMessageParts({ message: bare });
  const [lead, ...bodyLines] = parts.headline.split('\n');
  const body = bodyLines.join('\n').trim();

  // one leaf per fact: each field but the hint, then the fix
  const leaves = [
    ...Object.entries(parts.metadata ?? {})
      .filter(([key, value]) => key !== 'hint' && value !== undefined)
      .map(
        ([key, value]) =>
          `${key}: ${typeof value === 'string' ? value : JSON.stringify(value)}`,
      ),
    ...(parts.hint ? [`fix: ${parts.hint}`] : []),
  ];
  const frame = leaves.map(
    (leaf, index) => `   ${index === leaves.length - 1 ? '└─' : '├─'} ${leaf}`,
  );
  const bodyBlock = body
    ? ['   │', ...body.split('\n').map((line) => `   │  ${line}`)]
    : [];
  return [`${header} ${lead}`, ...frame, ...bodyBlock].join('\n');
};
