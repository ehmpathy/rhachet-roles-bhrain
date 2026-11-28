import { asRouteStackFilePath } from './asRouteStackFilePath';

const TEST_CASES = [
  {
    description: 'a shell keys its stack by the branch alone',
    given: { caller: { seat: null, key: null, keyValid: true } },
    expect: '/repo/.route/.stacks/beav.feat-x.tsv',
  },
  {
    description: 'a seated clone keys its stack by branch and seat',
    given: { caller: { seat: 'beta', key: null, keyValid: true } },
    expect: '/repo/.route/.stacks/beav.feat-x.beta.tsv',
  },
  {
    description: 'a keyed driver keys its stack by branch, seat, and key',
    given: { caller: { seat: 'beta', key: 'k1', keyValid: true } },
    expect: '/repo/.route/.stacks/beav.feat-x.beta.k1.tsv',
  },
];

describe('asRouteStackFilePath', () => {
  TEST_CASES.forEach((thisCase) =>
    test(thisCase.description, () => {
      const stackPath = asRouteStackFilePath({
        root: '/repo',
        branch: 'beav/feat-x',
        caller: thisCase.given.caller,
      });
      expect(stackPath).toEqual(thisCase.expect);
    }),
  );
});
