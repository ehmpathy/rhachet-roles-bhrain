import { HelpfulError } from 'helpful-errors';

import type { InstinctAskFaultRecord } from './InstinctAskRecord';

/**
 * .what = the fault record of one thrown value: its class, its headline, its hint, its entry
 * .why = the trail keeps what a human needs to tell a dead instinct from a quiet one, and no
 *        more; the headline is the first line, since a HelpfulError message carries its metadata
 *        serialized beneath it
 */
export const asInstinctAskFaultRecord = (input: {
  error: unknown;
  entry: InstinctAskFaultRecord['entry'];
}): InstinctAskFaultRecord => {
  // a non-Error throw keeps its text, under no class
  if (!(input.error instanceof Error))
    return {
      class: 'unknown',
      headline: String(input.error),
      hint: null,
      entry: input.entry,
    };

  // the hint, where the error carries one
  const metadata =
    input.error instanceof HelpfulError ? input.error.metadata : undefined;
  const hint =
    metadata && typeof metadata.hint === 'string' ? metadata.hint : null;

  return {
    class: input.error.constructor.name,
    headline: input.error.message.split('\n')[0] ?? '',
    hint,
    entry: input.entry,
  };
};
