import * as fs from 'fs/promises';
import { ConstraintError, MalfunctionError } from 'helpful-errors';
import { today } from 'iso-time';
import * as path from 'path';

import { AchieverCoverage } from '@src/domain.objects/Achiever/AchieverCoverage';

/**
 * .what = closes asks with a why and no goal
 * .why = a remark or a one-line answer is covered without a fake goal; the why stays on record,
 *        so a close is a claim a reader can check, never a silent skip
 */
export const setAskClosed = async (input: {
  hashes: string[];
  why: string;
  scopeDir: string;
}): Promise<{ coverage: AchieverCoverage[] }> => {
  if (!input.why.trim())
    throw new ConstraintError('a close with no goal owes a why', {
      hint: `rhx goal.memory.set --covers ${input.hashes.join(',')} --closed.why "<why no goal is owed>"`,
    });

  const coveredAt = today();
  const coverage = input.hashes.map(
    (hash) =>
      new AchieverCoverage({
        hash,
        goalSlug: null,
        closedWhy: input.why.trim(),
        coveredAt,
      }),
  );

  // a hash the ledger already holds is not appended again, so a retry leaves one row per ask
  await fs.mkdir(input.scopeDir, { recursive: true });
  const coveragePath = path.join(input.scopeDir, 'asks.coverage.jsonl');
  const hashesHeld = await getAllHashesOfCoverageFile({ coveragePath });
  const coverageNew = coverage.filter((c) => !hashesHeld.has(c.hash));
  if (coverageNew.length)
    await fs.appendFile(
      coveragePath,
      coverageNew.map((c) => JSON.stringify(c)).join('\n') + '\n',
    );
  // only the rows written are reported, so a covered ask never reads as closed here
  return { coverage: coverageNew };
};

/**
 * .what = the ask hashes a coverage ledger already holds; none when the ledger is absent
 */
const getAllHashesOfCoverageFile = async (input: {
  coveragePath: string;
}): Promise<Set<string>> => {
  const text = await fs
    .readFile(input.coveragePath, 'utf-8')
    .catch((error: NodeJS.ErrnoException) => {
      if (error.code === 'ENOENT') return '';
      throw error;
    });
  const lines = text.split('\n').filter((line) => line.trim() !== '');
  const hashes = lines.map((line, index) => {
    try {
      return (JSON.parse(line) as { hash: string }).hash;
    } catch (error) {
      if (!(error instanceof SyntaxError)) throw error;
      throw new MalfunctionError('the coverage ledger holds a torn line', {
        path: input.coveragePath,
        line: index + 1,
        hint: 'repair or remove that line of the ledger, then run the close again',
      });
    }
  });
  return new Set(hashes);
};
