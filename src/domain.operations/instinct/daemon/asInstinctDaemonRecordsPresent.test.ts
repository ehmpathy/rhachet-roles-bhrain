import { asInstinctDaemonRecordsPresent } from './asInstinctDaemonRecordsPresent';

const TEST_CASES: Array<{
  description: string;
  given: {
    reads: Array<{ name: string; file: string; record: number | null }>;
  };
  expected: Array<{ name: string; file: string; record: number }>;
}> = [
  {
    description: 'no reads keep none',
    given: { reads: [] },
    expected: [],
  },
  {
    description: 'a torn read is dropped, the rest keep their order',
    given: {
      reads: [
        { name: 'a', file: '/d/a.json', record: 1 },
        { name: 'b', file: '/d/b.json', record: null },
        { name: 'c', file: '/d/c.json', record: 3 },
      ],
    },
    expected: [
      { name: 'a', file: '/d/a.json', record: 1 },
      { name: 'c', file: '/d/c.json', record: 3 },
    ],
  },
  {
    description: 'a record of zero is present, never dropped as falsy',
    given: { reads: [{ name: 'z', file: '/d/z.json', record: 0 }] },
    expected: [{ name: 'z', file: '/d/z.json', record: 0 }],
  },
];

describe('asInstinctDaemonRecordsPresent', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(asInstinctDaemonRecordsPresent(thisCase.given)).toEqual(
        thisCase.expected,
      );
    }),
  );
});
