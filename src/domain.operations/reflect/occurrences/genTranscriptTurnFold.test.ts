import { given, then, when } from 'test-fns';

import { genTranscriptTurnFold } from './genTranscriptTurnFold';

/**
 * .what = fold a list of records into turns, as a transcript read would
 */
const asTurns = (input: { records: Record<string, unknown>[] }) => {
  const fold = genTranscriptTurnFold({ thread: 'main' });
  const closed = input.records.flatMap((record) => {
    const turn = fold.push({ record });
    return turn ? [turn] : [];
  });
  return [...closed, fold.done()];
};

describe('genTranscriptTurnFold', () => {
  given('[case1] a turn that ends on a harness notice', () => {
    const records = [
      { type: 'user', message: { content: 'drive on' } },
      {
        type: 'assistant',
        message: {
          model: 'claude-opus',
          content: [{ type: 'text', text: 'the fix is pushed.' }],
        },
      },
      {
        type: 'assistant',
        message: {
          model: '<synthetic>',
          content: [{ type: 'text', text: "You've hit your weekly limit" }],
        },
      },
    ];

    when('[t0] the records are folded', () => {
      const turns = asTurns({ records });

      then('the notice is not a step: the clone never said it', () => {
        const last = turns.at(-1)!;
        expect(last.steps).toEqual([
          { kind: 'text', text: 'the fix is pushed.' },
        ]);
      });
    });
  });

  given('[case2] a turn the clone ends in its own words', () => {
    const records = [
      { type: 'user', message: { content: 'go' } },
      {
        type: 'assistant',
        message: {
          model: 'claude-opus',
          content: [{ type: 'text', text: 'done; the clamp is green.' }],
        },
      },
    ];

    when('[t0] the records are folded', () => {
      const turns = asTurns({ records });

      then('its text is a step', () => {
        expect(turns.at(-1)!.steps).toEqual([
          { kind: 'text', text: 'done; the clamp is green.' },
        ]);
      });
    });
  });
});
