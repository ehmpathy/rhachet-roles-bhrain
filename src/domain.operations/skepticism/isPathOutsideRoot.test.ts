import { isPathOutsideRoot } from './isPathOutsideRoot';

const TEST_CASES = [
  { description: 'a path inside the root', given: 'src/a.ts', expect: false },
  {
    description: 'a path that dips and returns',
    given: 'src/../a.ts',
    expect: false,
  },
  {
    description: 'a path that climbs above',
    given: '../other/a.ts',
    expect: true,
  },
  {
    description: 'a path that climbs via a dip',
    given: 'src/../../a.ts',
    expect: true,
  },
  { description: 'the parent itself', given: '..', expect: true },
  {
    description: 'a name that opens with two dots',
    given: '..hidden/a.ts',
    expect: false,
  },
];

describe('isPathOutsideRoot', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(isPathOutsideRoot({ path: thisCase.given })).toEqual(
        thisCase.expect,
      );
    }),
  );
});
