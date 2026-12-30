import { asRoutePathAbs } from './asRoutePathAbs';

describe('asRoutePathAbs', () => {
  const TEST_CASES = [
    {
      description: 'a relative path is taken from the repo root',
      given: { path: '.behavior/demo', repoRoot: '/repo' },
      expect: '/repo/.behavior/demo',
    },
    {
      description: 'an absolute path is taken as it is',
      given: { path: '/tmp/demo', repoRoot: '/repo' },
      expect: '/tmp/demo',
    },
    {
      description: 'the repo root itself',
      given: { path: '.', repoRoot: '/repo' },
      expect: '/repo',
    },
  ];

  TEST_CASES.forEach((thisCase) =>
    test(thisCase.description, () => {
      expect(asRoutePathAbs(thisCase.given)).toEqual(thisCase.expect);
    }),
  );
});
