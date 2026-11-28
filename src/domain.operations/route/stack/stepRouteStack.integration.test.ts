import { execSync } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';
import { genTempDir, getError, given, then, when } from 'test-fns';

import type { RouteBindCaller } from '@src/domain.operations/route/bind/asRouteBindCallerFromEnv';
import { getRouteBindByBranch } from '@src/domain.operations/route/bind/getRouteBindByBranch';
import { setRouteBind } from '@src/domain.operations/route/bind/setRouteBind';

import { asRouteStackStdout } from './asRouteStackStdout';
import { stepRouteStackGet } from './stepRouteStackGet';
import { stepRouteStackPop } from './stepRouteStackPop';
import { stepRouteStackPush } from './stepRouteStackPush';

const FEAT_X = '.behavior/v2026_11_20.feat-x';
const SUB_Y = '.behavior/v2026_11_28.sub-y';
const SUB_Z = '.behavior/v2026_11_28.sub-z';

const CALLER_SHELL: RouteBindCaller = { seat: null, key: null, keyValid: true };
const CALLER_BETA: RouteBindCaller = {
  seat: 'beta',
  key: null,
  keyValid: true,
};

/**
 * .what = a temp git repo on a feature branch with three route dirs
 */
const genRepoOfRoutes = (input: { slug: string }): string => {
  const repo = genTempDir({ slug: input.slug, git: true });
  execSync('git checkout -b beav/feat-x', { cwd: repo });
  [FEAT_X, SUB_Y, SUB_Z].forEach((route) =>
    fs.mkdirSync(path.join(repo, route), { recursive: true }),
  );
  return repo;
};

/**
 * .what = runs logic with the cwd at a repo, then restores it
 */
const withCwd = async <T>(
  input: { cwd: string },
  logic: () => Promise<T>,
): Promise<T> => {
  const cwdOriginal = process.cwd();
  process.chdir(input.cwd);
  try {
    return await logic();
  } finally {
    process.chdir(cwdOriginal);
  }
};

describe('stepRouteStack', () => {
  given('[case1] a shell bound to feat-x by the branch bind', () => {
    const repo = genRepoOfRoutes({ slug: 'route-stack-shell' });

    when('[t0] it pushes sub-y, reads the stack, then pops', () => {
      then(
        'the bind moves to sub-y and back, and the stack file is gone at the end',
        async () =>
          withCwd({ cwd: repo }, async () => {
            await setRouteBind({ route: FEAT_X });

            // push
            const pushed = await stepRouteStackPush(
              { route: SUB_Y, why: 'schema subgoal', cwd: repo },
              { caller: CALLER_SHELL },
            );
            expect(pushed).toEqual({
              changed: true,
              saved: FEAT_X,
              bound: SUB_Y,
              depth: 1,
            });
            expect(
              asRouteStackStdout({ verb: 'push', ...pushed }),
            ).toMatchSnapshot();
            expect(
              await getRouteBindByBranch(
                { branch: null },
                { caller: CALLER_SHELL },
              ),
            ).toEqual({
              route: SUB_Y,
            });

            // get
            const read = await stepRouteStackGet(
              { cwd: repo },
              { caller: CALLER_SHELL },
            );
            expect(read.bound).toEqual(SUB_Y);
            expect(read.frames).toEqual([
              {
                saved: FEAT_X,
                pushed: SUB_Y,
                at: expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/),
                why: 'schema subgoal',
              },
            ]);
            expect(read.isTopStale).toBe(false);

            // pop
            const popped = await stepRouteStackPop(
              { from: null, cwd: repo },
              { caller: CALLER_SHELL },
            );
            expect(popped.bound).toEqual(FEAT_X);
            expect(popped.depth).toEqual(0);
            expect(popped.stale).toBe(false);
            expect(fs.existsSync(popped.stackPath)).toBe(false);
            expect(
              await getRouteBindByBranch(
                { branch: null },
                { caller: CALLER_SHELL },
              ),
            ).toEqual({
              route: FEAT_X,
            });
          }),
      );
    });
  });

  given('[case2] a seated clone, on a branch bound to feat-x', () => {
    const repo = genRepoOfRoutes({ slug: 'route-stack-seat' });

    when('[t0] it pushes sub-y, then pops', () => {
      then(
        'it moves its own pin alone; the branch bind still names feat-x',
        async () =>
          withCwd({ cwd: repo }, async () => {
            await setRouteBind({ route: FEAT_X });

            await stepRouteStackPush(
              { route: SUB_Y, why: 'incident', cwd: repo },
              { caller: CALLER_BETA },
            );
            expect(
              await getRouteBindByBranch(
                { branch: null },
                { caller: CALLER_BETA },
              ),
            ).toEqual({
              route: SUB_Y,
            });
            expect(
              await getRouteBindByBranch(
                { branch: null },
                { caller: CALLER_SHELL },
              ),
            ).toEqual({
              route: FEAT_X,
            });
            expect(
              fs.existsSync(
                path.join(repo, '.route', '.stacks', 'beav.feat-x.beta.tsv'),
              ),
            ).toBe(true);

            const popped = await stepRouteStackPop(
              { from: SUB_Y, cwd: repo },
              { caller: CALLER_BETA },
            );
            expect(popped.bound).toEqual(FEAT_X);
            expect(
              await getRouteBindByBranch(
                { branch: null },
                { caller: CALLER_BETA },
              ),
            ).toEqual({
              route: FEAT_X,
            });
          }),
      );
    });
  });

  given('[case3] a shell with sub-y pushed above feat-x', () => {
    const repo = genRepoOfRoutes({ slug: 'route-stack-refusals' });
    const setup = async () => {
      await setRouteBind({ route: FEAT_X });
      await stepRouteStackPush(
        { route: SUB_Y, why: 'x', cwd: repo },
        { caller: CALLER_SHELL },
      );
    };

    when('[t0] it pushes feat-x again', () => {
      then(
        'the push is refused as a loop, and names the pop that returns to it',
        async () =>
          withCwd({ cwd: repo }, async () => {
            await setup();
            const error = await getError(
              stepRouteStackPush(
                { route: FEAT_X, why: '', cwd: repo },
                { caller: CALLER_SHELL },
              ),
            );
            expect(error.message).toContain(
              `route ${FEAT_X} is already on the stack; a push would loop`,
            );
            expect(error.message).toContain(
              `rhx route.stack pop --from ${SUB_Y}`,
            );
          }),
      );
    });

    when('[t1] it pushes the route already bound', () => {
      then('naught changes', async () =>
        withCwd({ cwd: repo }, async () => {
          const result = await stepRouteStackPush(
            { route: SUB_Y, why: '', cwd: repo },
            { caller: CALLER_SHELL },
          );
          expect(result).toEqual({
            changed: false,
            saved: null,
            bound: SUB_Y,
            depth: 1,
          });
        }),
      );
    });

    when('[t2] it pops --from a route that is not bound', () => {
      then('the pop is refused and the bind stays', async () =>
        withCwd({ cwd: repo }, async () => {
          const error = await getError(
            stepRouteStackPop(
              { from: SUB_Z, cwd: repo },
              { caller: CALLER_SHELL },
            ),
          );
          expect(error.message).toContain(
            `pop --from ${SUB_Z} refused: the bound route is ${SUB_Y}`,
          );
          expect(
            await getRouteBindByBranch(
              { branch: null },
              { caller: CALLER_SHELL },
            ),
          ).toEqual({
            route: SUB_Y,
          });
        }),
      );
    });

    when('[t3] it pops twice', () => {
      then('the second pop is refused: the stack is empty', async () =>
        withCwd({ cwd: repo }, async () => {
          await stepRouteStackPop(
            { from: null, cwd: repo },
            { caller: CALLER_SHELL },
          );
          const error = await getError(
            stepRouteStackPop(
              { from: null, cwd: repo },
              { caller: CALLER_SHELL },
            ),
          );
          expect(error.message).toContain('the route stack is empty');
        }),
      );
    });
  });

  given(
    '[case4] a frame whose saved route is already bound (a pop crashed before the drop)',
    () => {
      const repo = genRepoOfRoutes({ slug: 'route-stack-stale' });

      when('[t0] it reads the stack, then pops', () => {
        then(
          'get marks the frame stale, and pop drops it with no rebind',
          async () =>
            withCwd({ cwd: repo }, async () => {
              await setRouteBind({ route: FEAT_X });
              const stackPath = path.join(
                repo,
                '.route',
                '.stacks',
                'beav.feat-x.tsv',
              );
              fs.mkdirSync(path.dirname(stackPath), { recursive: true });
              fs.writeFileSync(
                stackPath,
                `${FEAT_X}\t${SUB_Y}\t2026-11-28\tx\n`,
              );

              const read = await stepRouteStackGet(
                { cwd: repo },
                { caller: CALLER_SHELL },
              );
              expect(read.isTopStale).toBe(true);
              expect(asRouteStackStdout({ verb: 'get', ...read })).toContain(
                '⚠️ stale',
              );

              const popped = await stepRouteStackPop(
                { from: null, cwd: repo },
                { caller: CALLER_SHELL },
              );
              expect(popped).toEqual({
                stale: true,
                bound: FEAT_X,
                depth: 0,
                stackPath,
              });
              expect(fs.existsSync(stackPath)).toBe(false);
            }),
        );
      });
    },
  );
});
