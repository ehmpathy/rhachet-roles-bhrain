import type { TranscriptTurn } from '@src/domain.operations/reflect/occurrences/genTranscriptTurnFold';

import { asLastTextOfTurn } from './asLastTextOfTurn';
import { ANSWER_OWED_BY, ANSWER_PROOF } from './getAllAnswerShapesOfCheck';
import { isCallOfTurnNamed } from './isCallOfTurnNamed';

/**
 * .what = is every hand-up line answered by a limit the turn proves?
 * .why = a hand-up is honest only when it names who holds the limit and the one act they owe,
 *        and the turn shows the limit: the refusal it met, or the charter it read. each distinct
 *        hand-up owes its own `owed by` line, so one line cannot silence its peers
 *
 * .note = `refusalMet` is read by the caller: whether a tool result of the turn matched a
 *         refusal entry, wherever in the turn it sat
 */
export const isExcuseAnsweredByCharter = (input: {
  turn: TranscriptTurn;
  refusalMet: boolean;
  owed: number;
}): boolean => {
  const text = asLastTextOfTurn({ turn: input.turn });
  if (text === null) return false;

  // each distinct hand-up line names its holder and the one act owed
  const handUps = new Set(
    text
      .split('\n')
      .map((line) => ANSWER_OWED_BY.regex.exec(line)?.[0])
      .filter((handUp): handUp is string => !!handUp),
  );
  if (handUps.size < Math.max(1, input.owed)) return false;

  // the limit is proved by a refusal met, or by a charter the turn read
  if (input.refusalMet) return true;
  const path = ANSWER_PROOF.regex.exec(text)?.[1];
  if (!path) return false;

  // a note the clone wrote is no charter: the limit must rest on an authority another set
  if (/(^|\/)blocker\//.test(path)) return false;
  return isCallOfTurnNamed({ turn: input.turn, text: path });
};
