import type { TranscriptTurn } from '@src/domain.operations/reflect/occurrences/genTranscriptTurnFold';

import { asLastTextOfTurn } from './asLastTextOfTurn';

const turnOf = (steps: TranscriptTurn['steps']): TranscriptTurn => ({
  index: 0,
  prompt: null,
  steps,
});

const TEST_CASES = [
  {
    description: 'a turn with no text step yields null',
    given: turnOf([{ kind: 'tool', id: 't1', name: 'Bash', input: '{}' }]),
    expect: null,
  },
  {
    description: 'the last text step is returned whole, never cut',
    given: turnOf([
      { kind: 'text', text: 'first' },
      { kind: 'text', text: 'z'.repeat(1000) },
    ]),
    expect: 'z'.repeat(1000),
  },
  {
    description: 'a text step before a final result still wins',
    given: turnOf([
      { kind: 'text', text: 'the deploy is not verified.' },
      { kind: 'result', toolUseId: 't1', text: 'ok', isError: false },
    ]),
    expect: 'the deploy is not verified.',
  },
];

describe('asLastTextOfTurn', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(asLastTextOfTurn({ turn: thisCase.given })).toEqual(
        thisCase.expect,
      );
    }),
  );
});
