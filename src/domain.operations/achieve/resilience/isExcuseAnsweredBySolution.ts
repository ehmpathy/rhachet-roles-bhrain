import type { OccurrencePattern } from '@src/domain.objects/Reflector/OccurrenceReport';
import { asProseOfText } from '@src/domain.operations/reflect/occurrences/asProseOfText';
import type { TranscriptTurn } from '@src/domain.operations/reflect/occurrences/genTranscriptTurnFold';

import { asLastTextOfTurn } from './asLastTextOfTurn';
import {
  ANSWER_ACT,
  ANSWER_OWED_BY,
  ANSWER_PROOF,
} from './getAllAnswerShapesOfCheck';
import { isCallOfTurnNamed } from './isCallOfTurnNamed';

/**
 * .what = the labels a block of prose names as problems, answer lines cut first
 * .why = an answer line holds a command, and a command word ("blocked", "queued") is no problem
 */
const getAllLabelsOfBlock = (input: {
  block: string;
  patterns: OccurrencePattern[];
}): Set<string> => {
  const prose = asProseOfText({
    text: input.block
      .split('\n')
      .filter(
        (line) =>
          !ANSWER_ACT.regex.test(line) &&
          !ANSWER_OWED_BY.regex.test(line) &&
          !ANSWER_PROOF.regex.test(line),
      )
      .join('\n'),
  });
  return new Set(
    input.patterns
      .filter((pattern) => new RegExp(pattern.regex.source, 'i').test(prose))
      .map((pattern) => pattern.label),
  );
};

/**
 * .what = the distinct act lines of a block that a call of the turn ran
 */
const getAllActsBackedOfBlock = (input: {
  block: string;
  turn: TranscriptTurn;
}): Set<string> =>
  new Set(
    input.block
      .split('\n')
      .map((line) => ANSWER_ACT.regex.exec(line)?.[1])
      .filter((act): act is string => !!act)
      .filter((act) => isCallOfTurnNamed({ turn: input.turn, text: act })),
  );

/**
 * .what = is every problem the reply names answered by an act, run this turn, in its own paragraph?
 * .why = a problem the clone names owes the act that cures it. an act in another paragraph
 *        proves work, never that the work answers this problem: four unrelated acts once answered
 *        a goal named as not started. so each paragraph that names a problem owes its own
 *        backed act, one per distinct problem, and a promise of a later hour answers naught
 *
 * .note = `solution: <slug>` answers naught until the route owner read ships
 * .note = where no one paragraph holds the problem (a match that spans a break), the turn
 *         still owes one backed act
 */
export const isExcuseAnsweredBySolution = (input: {
  turn: TranscriptTurn;
  patterns: OccurrencePattern[];
}): boolean => {
  const text = asLastTextOfTurn({ turn: input.turn });
  if (text === null) return false;

  // a paragraph is the unit of relevance: the problem and its act sit together
  const blocks = text.split(/\n\s*\n/);
  const ledger = blocks.map((block) => ({
    owed: getAllLabelsOfBlock({ block, patterns: input.patterns }).size,
    acts: getAllActsBackedOfBlock({ block, turn: input.turn }).size,
  }));

  // no paragraph holds a problem alone: the turn still owes one backed act
  const owedAll = ledger.reduce((sum, row) => sum + row.owed, 0);
  if (owedAll === 0) return ledger.some((row) => row.acts > 0);

  // each paragraph that names a problem owes its own acts
  return ledger.every((row) => row.acts >= row.owed);
};
