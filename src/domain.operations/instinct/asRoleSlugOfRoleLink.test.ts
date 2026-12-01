import { asRoleSlugOfRoleLink } from './asRoleSlugOfRoleLink';

const TEST_CASES = [
  {
    description: 'a repo-relative link names its role',
    given: { roleLink: '.agent/repo=bhrain/role=skeptic' },
    expect: { output: 'skeptic' },
  },
  {
    description: 'a kebab role slug is kept whole',
    given: { roleLink: '.agent/repo=nheuron/role=deep-skeptic' },
    expect: { output: 'deep-skeptic' },
  },
  {
    description: 'a dir that merely holds "role=" mid-name is not cut',
    given: { roleLink: '.agent/repo=demo/role=role=x' },
    expect: { output: 'role=x' },
  },
];

describe('asRoleSlugOfRoleLink', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(asRoleSlugOfRoleLink(thisCase.given)).toEqual(
        thisCase.expect.output,
      );
    }),
  );
});
