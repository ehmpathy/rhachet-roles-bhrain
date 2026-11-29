import { asInstinctDaemonEnvKeysClosed } from './asInstinctDaemonEnvKeysClosed';

const TEST_CASES: Array<{
  description: string;
  results: Array<{ envKey: string; closed: boolean }>;
  expected: string[];
}> = [
  { description: 'no breakers, no keys', results: [], expected: [] },
  {
    description: 'only the breakers that moved are named, in order',
    results: [
      { envKey: 'default', closed: true },
      { envKey: 'alt', closed: false },
      { envKey: 'prep', closed: true },
    ],
    expected: ['default', 'prep'],
  },
];

describe('asInstinctDaemonEnvKeysClosed', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(
        asInstinctDaemonEnvKeysClosed({ results: thisCase.results }),
      ).toEqual(thisCase.expected);
    }),
  );
});
