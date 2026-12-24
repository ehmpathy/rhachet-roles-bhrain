import { readFile } from 'fs/promises';
import { MalfunctionError } from 'helpful-errors';

import { asParsedLine } from '@src/domain.operations/reflect/occurrences/asParsedLine';
import {
  genTranscriptTurnFold,
  type TranscriptTurn,
} from '@src/domain.operations/reflect/occurrences/genTranscriptTurnFold';

/**
 * .what = the last turn of a session's main thread, read from its transcript file
 * .why = the stop check grades the turn the clone is about to end; the fold is the one rule
 *        for where a turn starts and what it holds
 *
 * .note = a torn line halts: a stop gate that cannot read its turn must not pass it
 *         (rule.forbid.failhide)
 */
export const getOneTurnOfSession = async (input: {
  transcriptPath: string;
}): Promise<TranscriptTurn> => {
  const text = await readFile(input.transcriptPath, 'utf-8').catch(
    (error: unknown) => {
      throw new MalfunctionError('the session transcript cannot be read', {
        transcriptPath: input.transcriptPath,
        reason: error instanceof Error ? error.message : String(error),
      });
    },
  );

  const fold = genTranscriptTurnFold({ thread: 'main' });
  const lines = text.split('\n').filter((line) => line.trim().length > 0);
  lines.forEach((line, index) => {
    const record = asParsedLine({ line });
    if (record === 'torn')
      throw new MalfunctionError('the session transcript holds a torn line', {
        transcriptPath: input.transcriptPath,
        line: index + 1,
        hint: 'read the session again once it is flushed, or pass --transcript <path> to grade another file',
      });
    if (record === null) return;
    fold.push({ record });
  });
  return fold.done();
};
