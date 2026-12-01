import { asSkepticismRecordRows } from './asSkepticismRecordRows';

const TEST_CASES = [
  {
    description: 'each record shows its own verdict, then each fault, in order',
    given: {
      verdicts: [
        { record: { slug: 'stage-is-prep' }, verdict: 'holds' },
        { record: { slug: 'fixture-was-stale' }, verdict: 'changed' },
      ],
      faults: [{ slug: 'torn-case', fault: 'lacks its claim field' }],
    },
    expect: [
      'stage-is-prep: holds',
      'fixture-was-stale: changed',
      'torn-case: does not parse (lacks its claim field)',
    ],
  },
  {
    description: 'no records and no faults yield no rows',
    given: { verdicts: [], faults: [] },
    expect: [],
  },
];

describe('asSkepticismRecordRows', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(asSkepticismRecordRows(thisCase.given)).toEqual(thisCase.expect);
    }),
  );
});
