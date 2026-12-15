import { asLearnerOwedStepLines } from './asLearnerOwedStepLines';

const TEST_CASES = [
  {
    description:
      'a walk step: no prior records, so the question then the command',
    given: {
      step: 'feel',
      question: 'how does the work feel?',
      prior: [],
      cmd: "rhx learn.via.walk set --stop feel --say '...'",
    },
    expected: [
      '   └─ owed: feel',
      '      ├─ ask: how does the work feel?',
      "      └─ run: rhx learn.via.walk set --stop feel --say '...'",
    ],
  },
  {
    description:
      'a reflect depth: the prior records sit between the question and the command',
    given: {
      step: 'depth 2',
      question: 'why did that happen?',
      prior: ['depth 1: the test pinned a minute'],
      cmd: 'rhx learn.via.reflect set --slug s --depth 2',
    },
    expected: [
      '   └─ owed: depth 2',
      '      ├─ ask: why did that happen?',
      '      ├─ depth 1: the test pinned a minute',
      '      └─ run: rhx learn.via.reflect set --slug s --depth 2',
    ],
  },
];

describe('asLearnerOwedStepLines', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(asLearnerOwedStepLines(thisCase.given)).toEqual(thisCase.expected);
    }),
  );
});
