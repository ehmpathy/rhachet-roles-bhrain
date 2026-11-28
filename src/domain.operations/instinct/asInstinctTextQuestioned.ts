import { isHumanTurn } from '@src/domain.operations/transcript/isHumanTurn';

import { asInstinctEntryText } from './asInstinctEntryText';
import {
  asInstinctTextFromTranscript,
  type InstinctFilter,
} from './asInstinctTextFromTranscript';

/**
 * .what = the slice of a turn where a question instinct's question would sit
 * .why = `reply` judges what the seat asked, so the seat's words hold it; `exchange` judges what
 *        the peer asked the seat, so the peer's message alone holds it. a `?` in the seat's own
 *        reply is no question asked to the seat
 *
 * .note = an `exchange` turn with no peer message holds no peer question, so it returns ''
 */
export const asInstinctTextQuestioned = (input: {
  entries: Record<string, unknown>[];
  filter: InstinctFilter;
}): string => {
  // reply: the seat's own words
  if (input.filter === 'reply')
    return asInstinctTextFromTranscript({
      entries: input.entries,
      filter: 'reply',
    });

  // exchange: the last peer message alone
  const entryHuman = [...input.entries]
    .reverse()
    .find((entry) => isHumanTurn(entry));
  return entryHuman ? asInstinctEntryText(entryHuman) : '';
};
