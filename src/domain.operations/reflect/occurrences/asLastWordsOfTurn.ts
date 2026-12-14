import { asTextHead } from './asTextHead';
import type { TranscriptTurnStep } from './genTranscriptTurnFold';

/**
 * .what = a turn's last assistant words, cut to a head; null when the turn held no text
 * .why = the words a clone ends a turn on are what a human reacts to, and what a report quotes
 */
export const asLastWordsOfTurn = (input: {
  steps: TranscriptTurnStep[];
}): string | null => {
  const text = input.steps.reduce<string | null>(
    (last, step) => (step.kind === 'text' ? step.text : last),
    null,
  );
  return text === null ? null : asTextHead({ text, at: 0 });
};
