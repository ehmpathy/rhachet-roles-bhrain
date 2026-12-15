import { asLearnPathShown } from './asLearnPathShown';

const TEST_CASES = [
  {
    description: 'a file under the root is shown relative to it',
    given: {
      repoRoot: '/repo',
      dir: '/repo/.agent/.cache/repo=bhrain/role=learner/skill=learn.via.walk',
      name: 'journal.md',
    },
    expect: {
      output:
        '.agent/.cache/repo=bhrain/role=learner/skill=learn.via.walk/journal.md',
    },
  },
  {
    description: 'a dotfile name keeps its dot',
    given: { repoRoot: '/repo', dir: '/repo/cache', name: '.on' },
    expect: { output: 'cache/.on' },
  },
];

describe('asLearnPathShown', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(asLearnPathShown(thisCase.given)).toEqual(thisCase.expect.output);
    }),
  );
});
