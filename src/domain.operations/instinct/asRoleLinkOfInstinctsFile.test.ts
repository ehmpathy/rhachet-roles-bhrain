import { asRoleLinkOfInstinctsFile } from './asRoleLinkOfInstinctsFile';

const TEST_CASES = [
  {
    description:
      'an instincts.yml under a role link yields the link, repo-relative',
    given: {
      repoRoot: '/repo',
      file: '/repo/.agent/repo=bhrain/role=skeptic/briefs/instincts/instincts.yml',
    },
    expect: '.agent/repo=bhrain/role=skeptic',
  },
  {
    description: 'a deep repo root resolves the same way',
    given: {
      repoRoot: '/home/x/worktrees/a',
      file: '/home/x/worktrees/a/.agent/repo=nheuron/role=skeptic/briefs/instincts/instincts.yml',
    },
    expect: '.agent/repo=nheuron/role=skeptic',
  },
];

describe('asRoleLinkOfInstinctsFile', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(asRoleLinkOfInstinctsFile(thisCase.given)).toEqual(
        thisCase.expect,
      );
    }),
  );
});
