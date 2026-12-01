import { asSkepticismDir } from './asSkepticismDir';

const TEST_CASES = [
  {
    description: 'a bound route holds the dir inside the route',
    given: { repoRoot: '/repo', route: '.behavior/v1.x' },
    expect: { output: '/repo/.behavior/v1.x/.skepticism' },
  },
  {
    description: 'no bound route holds the dir at the repo root',
    given: { repoRoot: '/repo', route: null },
    expect: { output: '/repo/.skepticism' },
  },
];

describe('asSkepticismDir', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(asSkepticismDir(thisCase.given)).toEqual(thisCase.expect.output);
    }),
  );
});
