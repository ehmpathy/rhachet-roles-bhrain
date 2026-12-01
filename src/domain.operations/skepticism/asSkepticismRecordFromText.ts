import { ConstraintError } from 'helpful-errors';
import { asIsoDateStamp } from 'iso-time';

import type { SkepticismRecord } from './SkepticismRecord';

/**
 * .what = the `key = value` fields of a case file, in a map
 * .why = a line that is not a field (the header, a blank) is skipped, so a human may annotate
 */
const asFieldsOfText = (input: { text: string }): Map<string, string> =>
  new Map(
    input.text.split('\n').flatMap((line) => {
      const matched = /^([a-z0-9.]+) = (.*)$/.exec(line.trim());
      return matched ? [[matched[1]!, matched[2]!.trim()] as const] : [];
    }),
  );

/**
 * .what = one record, parsed from its case file text
 * .why = a record the check cannot read is a contradiction it must name, so a bad field fails
 *        here, with the file and the fix, never as a silent skip
 */
export const asSkepticismRecordFromText = (input: {
  slug: string;
  text: string;
  pathShown: string;
}): SkepticismRecord => {
  const fields = asFieldsOfText({ text: input.text });
  const fieldOf = (key: string): string => {
    const value = fields.get(key);
    if (!value)
      throw new ConstraintError(
        `the record ${input.pathShown} lacks its ${key} field`,
        {
          hint: 'rewrite it with: rhx skepticism.record set --slug <slug> ...',
        },
      );
    return value;
  };

  // the claim and its read
  const claim = fieldOf('claim');
  const read = fieldOf('read');

  // the source: a file and its hash, or a command and its exit code
  const source: SkepticismRecord['source'] = (() => {
    if (fields.has('source.path'))
      return {
        kind: 'path' as const,
        path: fieldOf('source.path'),
        sha256: fieldOf('source.sha256'),
      };
    const exit = Number(fieldOf('source.exit'));
    if (!Number.isInteger(exit))
      throw new ConstraintError(
        `the record ${input.pathShown} has a source.exit that is not an integer`,
        { hint: 'set source.exit = <the exit code the command returned>' },
      );
    return {
      kind: 'command' as const,
      command: fieldOf('source.command'),
      exit,
    };
  })();

  // the day it was read: a bad date names its file, never crashes the read of its peers
  const on = fieldOf('on');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(on))
    throw new ConstraintError(
      `the record ${input.pathShown} has an on that is not a date (yyyy-mm-dd)`,
      { hint: 'set on = <the day the read ran, e.g. 2026-11-27>' },
    );

  return {
    slug: input.slug,
    claim,
    read,
    source,
    on: asIsoDateStamp(on),
  };
};
