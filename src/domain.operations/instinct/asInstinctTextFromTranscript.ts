import { isHumanTurn } from '@src/domain.operations/transcript/isHumanTurn';

import { asInstinctEntryText } from './asInstinctEntryText';

/**
 * .what = which slice of a turn an instinct reads
 * .why = `reply` judges what the seat said; `exchange` adds the peer message that opened the turn,
 *        so a question asked to the seat can be judged beside its answer
 */
export type InstinctFilter = 'reply' | 'exchange';

/**
 * .what = the text an instinct judges, from a turn's transcript entries
 * .why = the instinct reads only what the seat said since the last human prompt (and, for
 *        `exchange`, that prompt), never the tools the turn ran, so its cost is output tokens only
 *
 * .note = with no human prompt in the entries, the whole set counts as the turn
 */
export const asInstinctTextFromTranscript = (input: {
  entries: Record<string, unknown>[];
  filter: InstinctFilter;
}): string => {
  // find the last human prompt; the turn is every entry after it
  const indexHuman = input.entries.reduce(
    (found, entry, index) => (isHumanTurn(entry) ? index : found),
    -1,
  );
  const turn = input.entries.slice(indexHuman + 1);

  // the seat's words: assistant text blocks only
  const reply = turn
    .filter((entry) => entry.type === 'assistant')
    .map((entry) => asInstinctEntryText(entry))
    .filter((text) => text.length > 0)
    .join('\n\n');

  // reply: the seat's words alone
  if (input.filter === 'reply') return reply;

  // exchange: the peer message, then the seat's words
  const entryHuman = input.entries[indexHuman];
  const peer = entryHuman ? asInstinctEntryText(entryHuman) : '';
  if (!peer) return reply;
  return ['<<<PEER', peer, 'PEER>>>', '', '<<<REPLY', reply, 'REPLY>>>'].join(
    '\n',
  );
};
