import { given, then, when } from 'test-fns';

import { asInstinctDaemonTurnsPastCursor } from './asInstinctDaemonTurnsPastCursor';
import type { InstinctDaemonLine } from './getOneInstinctDaemonSlice';

const human = (text: string) => ({
  type: 'user',
  message: { content: [{ type: 'text', text }] },
});
const said = (text: string) => ({
  type: 'assistant',
  message: { content: [{ type: 'text', text }] },
});
const tool = () => ({
  type: 'user',
  message: { content: [{ type: 'tool_result' }] },
});

// five lines, ten bytes each: prompt a, reply a1, a tool result, prompt b, reply b1
const LINES: InstinctDaemonLine[] = [
  { from: 0, to: 10, at: '2026-11-29T00:00:00Z', entry: human('a?') },
  { from: 10, to: 20, at: '2026-11-29T00:00:01Z', entry: said('a1') },
  { from: 20, to: 30, at: '2026-11-29T00:00:02Z', entry: tool() },
  { from: 30, to: 40, at: '2026-11-29T00:01:00Z', entry: human('b?') },
  { from: 40, to: 50, at: '2026-11-29T00:01:01Z', entry: said('b1 longer') },
];

describe('asInstinctDaemonTurnsPastCursor', () => {
  given('[case1] a cursor at the start', () => {
    when('[t0] sliced', () => {
      const turns = asInstinctDaemonTurnsPastCursor({
        lines: LINES,
        cursor: { schema: 1, offset: 0, turnFrom: 0 },
      });
      then('two turns: the first closed by the second prompt', () => {
        expect(turns).toHaveLength(2);
        expect(turns[0]!.isComplete).toEqual(true);
        expect(turns[1]!.isComplete).toEqual(false);
      });
      then('each turn carries its prompt as context, then its lines', () => {
        expect(turns[0]!.entries[0]).toEqual(human('a?'));
        expect(turns[0]!.to).toEqual(30);
        expect(turns[1]!.turnFrom).toEqual(30);
      });
      then('chars count seat text only', () => {
        expect(turns[0]!.chars).toEqual(2);
        expect(turns[1]!.chars).toEqual(9);
      });
    });
  });

  given('[case2] a cursor mid-turn, past the first reply', () => {
    when('[t0] sliced', () => {
      const turns = asInstinctDaemonTurnsPastCursor({
        lines: LINES,
        cursor: { schema: 1, offset: 20, turnFrom: 0 },
      });
      then(
        'the first turn holds only the tool line, so it has no chars',
        () => {
          expect(turns[0]!.chars).toEqual(0);
          expect(turns[0]!.entries).toEqual([human('a?'), tool()]);
        },
      );
      then('the judged reply is not handed back', () => {
        expect(JSON.stringify(turns)).not.toContain('"a1"');
      });
    });
  });

  given('[case3] a cursor at the end', () => {
    when('[t0] sliced', () => {
      then('no turn is past it', () => {
        expect(
          asInstinctDaemonTurnsPastCursor({
            lines: LINES,
            cursor: { schema: 1, offset: 50, turnFrom: 30 },
          }),
        ).toEqual([]);
      });
    });
  });
});
