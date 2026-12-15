import { getOneLearnerSkillCacheDir } from './getOneLearnerSkillCacheDir';

const TEST_CASES = [
  {
    description:
      'a subdir of a tree: the state lives under the tree root, by skill',
    given: { cwd: '/repo/src/deep', skill: 'learn.via.walk', root: '/repo' },
    expect: {
      repoRoot: '/repo',
      dir: '/repo/.agent/.cache/repo=bhrain/role=learner/skill=learn.via.walk',
    },
  },
  {
    description: 'a peer skill computes its own dir from its name',
    given: { cwd: '/repo', skill: 'learn.via.reflect', root: '/repo' },
    expect: {
      repoRoot: '/repo',
      dir: '/repo/.agent/.cache/repo=bhrain/role=learner/skill=learn.via.reflect',
    },
  },
];

describe('getOneLearnerSkillCacheDir', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      const output = getOneLearnerSkillCacheDir(
        { cwd: thisCase.given.cwd, skill: thisCase.given.skill },
        { getGitRoot: () => thisCase.given.root },
      );
      expect(output).toEqual(thisCase.expect);
    }),
  );
});
