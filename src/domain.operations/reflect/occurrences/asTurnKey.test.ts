import { asTurnKey } from './asTurnKey';
import type { TranscriptTurn } from './genTranscriptTurnFold';

const TEST_CASES: {
  description: string;
  given: { sessionKey: string; turn: TranscriptTurn };
  expect: string;
}[] = [
  {
    description: 'a turn with no call is pinned by its step count and words',
    given: {
      sessionKey: 'sess',
      turn: {
        index: 3,
        prompt: null,
        steps: [{ kind: 'text', text: 'done' }],
      },
    },
    expect: 'sess#3#1###done',
  },
  {
    description: 'the first and last call ids pin a turn',
    given: {
      sessionKey: 'sess',
      turn: {
        index: 1,
        prompt: 'go',
        steps: [
          { kind: 'tool', id: 'toolu_a', name: 'Bash', input: '{}' },
          { kind: 'tool', id: 'toolu_b', name: 'Bash', input: '{}' },
          { kind: 'text', text: 'ok' },
        ],
      },
    },
    expect: 'sess#1#3#toolu_a#toolu_b#ok',
  },
  {
    description: 'the words are cut to 120 chars',
    given: {
      sessionKey: 'sess',
      turn: {
        index: 0,
        prompt: null,
        steps: [{ kind: 'text', text: 'w'.repeat(300) }],
      },
    },
    expect: `sess#0#1###${'w'.repeat(120)}`,
  },
];

describe('asTurnKey', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(asTurnKey(thisCase.given)).toEqual(thisCase.expect);
    }),
  );
});
