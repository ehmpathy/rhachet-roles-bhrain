import { asWalkOverviewLines } from './asWalkOverviewLines';

const TEST_CASES = [
  {
    description: 'one numbered line per stop, in rule order, by title',
    given: {},
    expect: {
      output: [
        '1. daydream',
        '2. feel',
        '3. learn',
        '4. zoom out',
        '5. zoom in',
      ],
    },
  },
];

describe('asWalkOverviewLines', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      const output = asWalkOverviewLines();
      expect(output).toEqual(thisCase.expect.output);
      expect(output.join('\n')).toContain('4. zoom out');
      expect(output.join('\n')).toMatchSnapshot();
    }),
  );
});
