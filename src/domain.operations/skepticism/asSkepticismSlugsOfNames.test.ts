import { asSkepticismSlugsOfNames } from './asSkepticismSlugsOfNames';

const TEST_CASES = [
  {
    description: 'case files yield their slugs, sorted',
    given: {
      names: [
        'inventory.of=skepticism.case=zeta.md',
        'inventory.of=skepticism.case=alpha.md',
      ],
    },
    expect: { output: ['alpha', 'zeta'] },
  },
  {
    description: 'the index and stray files are not records',
    given: {
      names: [
        'inventory.of=skepticism._.md',
        'notes.md',
        'inventory.of=skepticism.case=one.md',
        'inventory.of=skepticism.case=one.txt',
      ],
    },
    expect: { output: ['one'] },
  },
  {
    description: 'no names yield no slugs',
    given: { names: [] },
    expect: { output: [] },
  },
];

describe('asSkepticismSlugsOfNames', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(asSkepticismSlugsOfNames(thisCase.given)).toEqual(
        thisCase.expect.output,
      );
    }),
  );
});
