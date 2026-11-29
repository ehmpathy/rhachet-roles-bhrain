import { MalfunctionError } from 'helpful-errors';

import { existsSync, readFileSync } from 'node:fs';
import * as path from 'node:path';

/**
 * .what = the version of this bhrain package, read from its own `package.json`
 * .why = a session record names the version its tree runs, so the daemon of that version, and no
 *        other, serves it; no extant reader of bhrain's own version existed (vision, research)
 *
 * .note = walks up from this module to the first `package.json` named `rhachet-roles-bhrain`, so
 *         it reads the same in `src/` under jest and in `dist/` once installed
 */
export const getOneBhrainVersion = (input: { from: string }): string => {
  const found = [...Array(8).keys()]
    .map((depth) =>
      path.join(input.from, ...Array(depth).fill('..'), 'package.json'),
    )
    .find((candidate) => {
      if (!existsSync(candidate)) return false;
      const parsed: unknown = JSON.parse(readFileSync(candidate, 'utf-8'));
      return (
        typeof parsed === 'object' &&
        parsed !== null &&
        'name' in parsed &&
        parsed.name === 'rhachet-roles-bhrain'
      );
    });
  if (!found)
    throw new MalfunctionError('the bhrain package.json was not found', {
      from: input.from,
      hint: 'the rhachet-roles-bhrain install is broken; reinstall it: npm install rhachet-roles-bhrain',
    });
  const parsed: unknown = JSON.parse(readFileSync(found, 'utf-8'));
  const version =
    typeof parsed === 'object' && parsed !== null && 'version' in parsed
      ? parsed.version
      : null;
  if (typeof version !== 'string')
    throw new MalfunctionError('the bhrain package.json holds no version', {
      path: found,
      hint: 'the rhachet-roles-bhrain install is broken; reinstall it: npm install rhachet-roles-bhrain',
    });
  return version;
};
