import type { TranscriptTurn } from '@src/domain.operations/reflect/occurrences/genTranscriptTurnFold';

/**
 * .what = did a tool call of the turn carry this text in its input?
 * .why = an answer is proof by the transcript: the clone said it ran a command or read a path, and
 *        the turn shows a call that did
 *
 * .note = a raw input is json, so a quote in the text sits escaped there; both forms are read
 */
export const isCallOfTurnNamed = (input: {
  turn: TranscriptTurn;
  text: string;
}): boolean => {
  const bare = input.text.replace(/^`+|`+$/g, '').trim();
  if (bare.length === 0) return false;
  const escaped = JSON.stringify(bare).slice(1, -1);
  return input.turn.steps.some(
    (step) =>
      step.kind === 'tool' &&
      (step.input.includes(bare) || step.input.includes(escaped)),
  );
};
