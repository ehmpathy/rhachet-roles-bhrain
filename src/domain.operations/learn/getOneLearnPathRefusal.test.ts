import { getOneLearnPathRefusal } from './getOneLearnPathRefusal';

const REPO = '/home/demo/repo';

const TEST_CASES = [
  {
    description: 'a .md inside the repo may be written',
    given: { fileReal: `${REPO}/docs/reflections.md` },
    expect: null,
  },
  {
    description: 'the walk journal beside the learner state may be written',
    given: {
      fileReal: `${REPO}/.agent/.cache/repo=bhrain/role=learner/skill=learn.via.walk/journal.md`,
    },
    expect: null,
  },
  {
    description: 'a path outside the repo is refused',
    given: { fileReal: '/etc/notes.md' },
    expect: 'sits outside the repo',
  },
  {
    description: 'a peer dir that shares the repo prefix is refused',
    given: { fileReal: `${REPO}-evil/notes.md` },
    expect: 'sits outside the repo',
  },
  {
    description: 'a file that is not markdown is refused',
    given: { fileReal: `${REPO}/src/index.ts` },
    expect: 'is not a .md file',
  },
  {
    description: 'a .md inside .git is refused',
    given: { fileReal: `${REPO}/.git/notes.md` },
    expect: 'sits inside .git/, which holds tool state',
  },
  {
    description: 'a .md inside .claude is refused',
    given: { fileReal: `${REPO}/.claude/notes.md` },
    expect: 'sits inside .claude/, which holds tool state',
  },
  {
    description: "a .md inside another tool's cache is refused",
    given: { fileReal: `${REPO}/.agent/.cache/repo=other/notes.md` },
    expect: 'sits inside .agent/.cache/, which holds tool state',
  },
  {
    description: 'a .md inside .agent/.actors is refused',
    given: { fileReal: `${REPO}/.agent/.actors/notes.md` },
    expect: 'sits inside .agent/.actors/, which holds tool state',
  },
];

describe('getOneLearnPathRefusal', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(
        getOneLearnPathRefusal({
          fileReal: thisCase.given.fileReal,
          repoRootReal: REPO,
        }),
      ).toEqual(thisCase.expect);
    }),
  );
});
