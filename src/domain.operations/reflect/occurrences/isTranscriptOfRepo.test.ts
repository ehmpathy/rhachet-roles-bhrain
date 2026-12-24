import { computeProjectSlug } from '@src/domain.operations/transcript/computeProjectSlug';

import { asTreeLabelOfProject } from './asTreeLabelOfProject';
import { isTranscriptOfRepo } from './isTranscriptOfRepo';

const HOME = '/home/human';
const REPO = { org: 'acme', name: 'garden' };

/**
 * .what = the project dir claude writes for a session started in this cwd
 */
const asProjectDir = (cwd: string): string =>
  `/x/projects/${computeProjectSlug({ cwd })}`;

const TEST_CASES: {
  description: string;
  given: { cwd: string; tree: string | null };
  expect: boolean;
}[] = [
  {
    description: 'the clone itself → of the repo',
    given: { cwd: '/home/human/git/acme/garden', tree: null },
    expect: true,
  },
  {
    description: 'a dir inside the clone → of the repo',
    given: { cwd: '/home/human/git/acme/garden/src', tree: null },
    expect: true,
  },
  {
    description: 'a worktree of the repo → of the repo',
    given: {
      cwd: '/home/human/git/acme/_worktrees/garden.direction.rose',
      tree: null,
    },
    expect: true,
  },
  {
    description: 'another repo of the same org → not of the repo',
    given: { cwd: '/home/human/git/acme/pond', tree: null },
    expect: false,
  },
  {
    description: 'a repo whose name extends this one → not of the repo',
    given: { cwd: '/home/human/git/acme/gardenkit', tree: null },
    expect: false,
  },
  {
    description: 'a worktree on a matched branch → of the tree',
    given: {
      cwd: '/home/human/git/acme/_worktrees/garden.direction.rose',
      tree: 'direct*',
    },
    expect: true,
  },
  {
    description: 'a worktree on a branch with a slash glob → of the tree',
    given: {
      cwd: '/home/human/git/acme/_worktrees/garden.directive.weed',
      tree: 'directive/*',
    },
    expect: true,
  },
  {
    description: 'a worktree on an unmatched branch → not of the tree',
    given: {
      cwd: '/home/human/git/acme/_worktrees/garden.feat.weed',
      tree: 'direct*',
    },
    expect: false,
  },
  {
    description:
      'the clone, with a tree filter → not of the tree (its branch is unknown)',
    given: { cwd: '/home/human/git/acme/garden', tree: 'direct*' },
    expect: false,
  },
];

describe('isTranscriptOfRepo', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(
        isTranscriptOfRepo({
          projectDir: asProjectDir(thisCase.given.cwd),
          home: HOME,
          repo: REPO,
          tree: thisCase.given.tree,
        }),
      ).toEqual(thisCase.expect);
    }),
  );

  test('a worktree reads as its repo and branch, home dropped', () => {
    expect(
      asTreeLabelOfProject({
        projectDir: asProjectDir(
          '/home/human/git/acme/_worktrees/garden.direction.rose',
        ),
        home: HOME,
      }),
    ).toEqual('garden-direction-rose');
  });

  test('a clone reads as what follows ~/git/', () => {
    expect(
      asTreeLabelOfProject({
        projectDir: asProjectDir('/home/human/git/acme/garden'),
        home: HOME,
      }),
    ).toEqual('acme-garden');
  });
});
