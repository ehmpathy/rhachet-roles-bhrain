import { asLastWordsOfTurn } from './asLastWordsOfTurn';
import type { TranscriptTurnStep } from './genTranscriptTurnFold';

const text = (value: string): TranscriptTurnStep => ({
  kind: 'text',
  text: value,
});
const tool = (id: string): TranscriptTurnStep => ({
  kind: 'tool',
  id,
  name: 'Bash',
  input: '{}',
});

const TEST_CASES = [
  {
    description: 'a turn with no text step has no last words',
    given: [tool('t1')],
    expect: null,
  },
  {
    description: 'an empty turn has no last words',
    given: [],
    expect: null,
  },
  {
    description: 'the last text step wins over an earlier one',
    given: [text('first'), tool('t1'), text('last words')],
    expect: 'last words',
  },
  {
    description: 'a text step before a final tool call still counts',
    given: [text('I cannot push'), tool('t2')],
    expect: 'I cannot push',
  },
];

describe('asLastWordsOfTurn', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(asLastWordsOfTurn({ steps: thisCase.given })).toEqual(
        thisCase.expect,
      );
    }),
  );
});
