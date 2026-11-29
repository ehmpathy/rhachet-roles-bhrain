import { asInstinctOfRunTree } from './asInstinctOfRunTree';

const SHOWN = 'instinct.of --role skeptic';

const TEST_CASES: {
  description: string;
  given: Parameters<typeof asInstinctOfRunTree>[0];
  expect: { output: string };
}[] = [
  {
    description:
      'no instinct enabled is an empty run, and names the step that enables one',
    given: {
      shown: SHOWN,
      role: 'skeptic',
      result: { enabled: 0, nudges: [], held: null, faults: [] },
    },
    expect: {
      output: [
        '🦉 so it is',
        '',
        '🫧 instinct.of --role skeptic',
        '   ├─ enabled: 0',
        '   ├─ soft nudges: 0',
        '   ├─ faults: 0',
        '   ├─ held: no',
        '   └─ next: enable one with: rhx instinct.of --role skeptic set --as enabled',
        '',
      ].join('\n'),
    },
  },
  {
    description: 'a fault of each instinct is a leaf under the fault count',
    given: {
      shown: SHOWN,
      role: 'skeptic',
      result: {
        enabled: 2,
        nudges: [],
        held: null,
        faults: [
          { slug: 'question-assumptions', fault: 'the brain was not reached' },
          { slug: 'question-solutions', fault: 'the reply did not parse' },
        ],
      },
    },
    expect: {
      output: [
        '🦉 so it is',
        '',
        '🫧 instinct.of --role skeptic',
        '   ├─ enabled: 2',
        '   ├─ soft nudges: 0',
        '   ├─ faults: 2',
        '   │  ├─ question-assumptions: the brain was not reached',
        '   │  └─ question-solutions: the reply did not parse',
        '   └─ held: no',
        '',
      ].join('\n'),
    },
  },
  {
    description: 'a hard verdict reads held: yes, and its text follows',
    given: {
      shown: SHOWN,
      role: 'skeptic',
      result: {
        enabled: 1,
        nudges: ['a soft nudge'],
        held: 'the hard verdict',
        faults: [],
      },
    },
    expect: {
      output: [
        '🦉 so it is',
        '',
        '🫧 instinct.of --role skeptic',
        '   ├─ enabled: 1',
        '   ├─ soft nudges: 1',
        '   ├─ faults: 0',
        '   └─ held: yes',
        '',
        'a soft nudge',
        '',
        'the hard verdict',
        '',
      ].join('\n'),
    },
  },
];

describe('asInstinctOfRunTree', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(asInstinctOfRunTree(thisCase.given)).toEqual(
        thisCase.expect.output,
      );
    }),
  );
});
