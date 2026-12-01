import { given, then, when } from 'test-fns';

import { asInstinctDaemonCursorFresh } from './asInstinctDaemonCursorFresh';
import type { InstinctDaemonLine } from './getOneInstinctDaemonSlice';

const human = (text: string) => ({
  type: 'user',
  message: { content: [{ type: 'text', text }] },
});
const said = (text: string) => ({
  type: 'assistant',
  message: { content: [{ type: 'text', text }] },
});
const line = (
  from: number,
  entry: Record<string, unknown>,
): InstinctDaemonLine => ({ from, to: from + 10, at: null, entry });

const TEST_CASES: Array<{
  description: string;
  given: { lines: InstinctDaemonLine[] };
  expect: { offset: number };
}> = [
  {
    description: 'two prompts: the cursor starts at the last one',
    given: {
      lines: [
        line(0, human('a?')),
        line(10, said('a1')),
        line(20, human('b?')),
        line(30, said('b1')),
      ],
    },
    expect: { offset: 20 },
  },
  {
    description: 'no human prompt: the cursor starts at the first byte',
    given: { lines: [line(0, said('a1')), line(10, said('a2'))] },
    expect: { offset: 0 },
  },
  {
    description: 'no lines at all: the cursor starts at the first byte',
    given: { lines: [] },
    expect: { offset: 0 },
  },
];

describe('asInstinctDaemonCursorFresh', () => {
  TEST_CASES.map((thisCase) =>
    given(thisCase.description, () => {
      when('the fresh cursor is cast', () => {
        then('it sits at the expected byte, its turn opened there', () => {
          expect(asInstinctDaemonCursorFresh(thisCase.given)).toEqual({
            schema: 1,
            offset: thisCase.expect.offset,
            turnFrom: thisCase.expect.offset,
          });
        });
      });
    }),
  );
});
