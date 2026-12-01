import { asInstinctConcernLeaves } from './asInstinctConcernLeaves';

const TEST_CASES = [
  {
    description: 'no concerns renders no leaves',
    given: { concerns: [], indent: '   ' },
    expect: [],
  },
  {
    description:
      'one concern sits under └─, its concern beneath with a blank rail',
    given: {
      concerns: [{ claim: 'tests pass', concern: 'no run is cited' }],
      indent: '   ',
    },
    expect: ['   └─ "tests pass"', '      └─ no run is cited'],
  },
  {
    description:
      'two concerns: the first under ├─ with a │ rail, the last under └─',
    given: {
      concerns: [
        { claim: 'a', concern: 'one' },
        { claim: 'b', concern: 'two' },
      ],
      indent: '>',
    },
    expect: ['>├─ "a"', '>│  └─ one', '>└─ "b"', '>   └─ two'],
  },
];

describe('asInstinctConcernLeaves', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(asInstinctConcernLeaves(thisCase.given)).toEqual(thisCase.expect);
    }),
  );
});
