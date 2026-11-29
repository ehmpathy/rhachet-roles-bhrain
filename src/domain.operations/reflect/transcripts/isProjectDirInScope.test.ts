import { isProjectDirInScope } from './isProjectDirInScope';

const TEST_CASES = [
  {
    description: 'scope all keeps a dir of another tree',
    given: { slug: 'other', scope: 'all' as const, slugOfTree: 'mine' },
    expect: { output: true },
  },
  {
    description: 'scope tree keeps this tree dir',
    given: { slug: 'mine', scope: 'tree' as const, slugOfTree: 'mine' },
    expect: { output: true },
  },
  {
    description: 'scope tree drops a dir of another tree',
    given: { slug: 'other', scope: 'tree' as const, slugOfTree: 'mine' },
    expect: { output: false },
  },
];

describe('isProjectDirInScope', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(isProjectDirInScope(thisCase.given)).toEqual(
        thisCase.expect.output,
      );
    }),
  );
});
