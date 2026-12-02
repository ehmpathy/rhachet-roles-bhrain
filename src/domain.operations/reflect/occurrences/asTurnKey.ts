import type { TranscriptTurn } from './genTranscriptTurnFold';

/**
 * .what = how much of a turn's last words the key carries
 */
const KEY_TEXT_CHARS = 120;

/**
 * .what = an identity for one turn, the same in every copy of its session
 * .why = a session copied to a second actor dir is read twice; a key per turn lets the two
 *        reads count once, while a turn the copies do NOT share still counts in each
 *
 * .note = a tool call id (`toolu_…`) is unique across every session, so the first and last
 *         call of a turn pin it; a turn with no call is pinned by its step count and words
 */
export const asTurnKey = (input: {
  sessionKey: string;
  turn: TranscriptTurn;
}): string => {
  const { steps } = input.turn;
  const tools = steps.flatMap((step) =>
    step.kind === 'tool' ? [step.id] : [],
  );
  const lastText = steps.reduce<string>(
    (last, step) => (step.kind === 'text' ? step.text : last),
    '',
  );
  return [
    input.sessionKey,
    input.turn.index,
    steps.length,
    tools[0] ?? '',
    tools.at(-1) ?? '',
    lastText.slice(0, KEY_TEXT_CHARS),
  ].join('#');
};
