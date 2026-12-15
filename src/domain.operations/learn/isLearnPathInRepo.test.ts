import { isLearnPathInRepo } from './isLearnPathInRepo';

const REPO = '/tmp/demo-repo';

const TEST_CASES = [
  {
    description: 'a file inside the repo is in',
    given: { file: '/tmp/demo-repo/notes/reflect.md' },
    expect: true,
  },
  {
    description: 'a file whose name starts with dots but sits inside is in',
    given: { file: '/tmp/demo-repo/..notes.md' },
    expect: true,
  },
  {
    description: 'a file above the repo via ../ is out',
    given: { file: '/tmp/demo-repo/../escape.md' },
    expect: false,
  },
  {
    description: 'a file elsewhere on disk is out',
    given: { file: '/etc/escape.md' },
    expect: false,
  },
  {
    description: 'the repo root itself is not a file target',
    given: { file: '/tmp/demo-repo' },
    expect: false,
  },
];

describe('isLearnPathInRepo', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(
        isLearnPathInRepo({ file: thisCase.given.file, repoRoot: REPO }),
      ).toEqual(thisCase.expect);
    }),
  );
});
