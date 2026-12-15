import { asLearnTreeLines } from './asLearnTreeLines';

const TEST_CASES = [
  {
    description: 'the last line takes the end glyph, the rest the branch glyph',
    given: { lines: ['a', 'b', 'c'], indent: '   │  ' },
    expect: { output: ['   │  ├─ a', '   │  ├─ b', '   │  └─ c'] },
  },
  {
    description: 'a single line takes the end glyph',
    given: { lines: ['only'], indent: '  ' },
    expect: { output: ['  └─ only'] },
  },
  {
    description: 'no lines render naught',
    given: { lines: [], indent: '  ' },
    expect: { output: [] as string[] },
  },
];

describe('asLearnTreeLines', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(asLearnTreeLines(thisCase.given)).toEqual(thisCase.expect.output);
    }),
  );
});
