import { asInstinctGlobsOfRole } from './asInstinctGlobsOfRole';

const TEST_CASES = [
  {
    description: 'each glob is joined onto the role link',
    given: {
      globs: ['briefs/rule.*.md', 'briefs/instincts/a/case=*.md'],
      roleLink: '.agent/repo=bhrain/role=skeptic',
    },
    expect: [
      '.agent/repo=bhrain/role=skeptic/briefs/rule.*.md',
      '.agent/repo=bhrain/role=skeptic/briefs/instincts/a/case=*.md',
    ],
  },
  {
    description: 'a glob that climbs out of the role dir resolves posix-style',
    given: { globs: ['../shared/*.md'], roleLink: '.agent/repo=x/role=y' },
    expect: ['.agent/repo=x/shared/*.md'],
  },
  {
    description: 'no globs is no globs',
    given: { globs: [], roleLink: '.agent/repo=x/role=y' },
    expect: [],
  },
];

describe('asInstinctGlobsOfRole', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(asInstinctGlobsOfRole(thisCase.given)).toEqual(thisCase.expect);
    }),
  );
});
