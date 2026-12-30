import { asRouteDocPaths } from './asRouteDocPaths';

const TEST_CASES = [
  {
    description:
      'a relative path is looked for from the route first, then the repo root',
    given: {
      path: '.fulcrums/F1.md',
      route: '.behavior/demo',
      repoRoot: '/repo',
    },
    expect: ['/repo/.behavior/demo/.fulcrums/F1.md', '/repo/.fulcrums/F1.md'],
  },
  {
    description: 'an absolute route is taken as it is',
    given: {
      path: '.fulcrums/F1.md',
      route: '/repo/.behavior/demo',
      repoRoot: '/repo',
    },
    expect: ['/repo/.behavior/demo/.fulcrums/F1.md', '/repo/.fulcrums/F1.md'],
  },
  {
    description: 'an absolute path is the one place',
    given: { path: '/else/F1.md', route: '.behavior/demo', repoRoot: '/repo' },
    expect: ['/else/F1.md'],
  },
  {
    description: 'a route that is the repo root is said once',
    given: { path: 'F1.md', route: '.', repoRoot: '/repo' },
    expect: ['/repo/F1.md'],
  },
];

describe('asRouteDocPaths', () => {
  TEST_CASES.forEach((thisCase) =>
    test(thisCase.description, () => {
      expect(asRouteDocPaths(thisCase.given)).toEqual(thisCase.expect);
    }),
  );
});
