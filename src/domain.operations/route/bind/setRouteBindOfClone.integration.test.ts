import { execSync } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';
import { genTempDir, getError, given, then, when } from 'test-fns';

import type { RouteBindCaller } from './asRouteBindCallerFromEnv';
import { assertRouteIsBoundToClone } from './assertRouteIsBoundToClone';
import { delRouteBindOfClone } from './delRouteBindOfClone';
import { getRouteBindByBranch } from './getRouteBindByBranch';
import { getRouteBindOfClone } from './getRouteBindOfClone';
import { setRouteBind } from './setRouteBind';
import { setRouteBindOfClone } from './setRouteBindOfClone';

const FEAT_X = '.behavior/v2026_11_20.feat-x';
const INCIDENT = '.behavior/incident.2026_11_28.flake';

const CALLER_SHELL: RouteBindCaller = { seat: null, key: null, keyValid: true };
const CALLER_BETA = { seat: 'beta', key: null, keyValid: true };
const CALLER_BETA_K1 = { seat: 'beta', key: 'k1', keyValid: true };
const CALLER_GAMMA = { seat: 'gamma', key: null, keyValid: true };

/**
 * .what = a temp git repo on a feature branch with two route dirs
 */
const genRepoOfRoutes = (input: { slug: string }): string => {
  const repo = genTempDir({ slug: input.slug, git: true });
  execSync('git checkout -b beav/feat-x', { cwd: repo });
  [FEAT_X, INCIDENT].forEach((route) =>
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

describe('setRouteBindOfClone', () => {
  given(
    '[case1] a branch bound to feat-x, and seat beta pins the incident (#871)',
    () => {
      const repo = genRepoOfRoutes({ slug: 'bind-clone-pin' });

      when('[t0] each caller reads its bind', () => {
        then(
          'beta reads the incident; a shell and seat gamma read feat-x',
          async () =>
            withCwd({ cwd: repo }, async () => {
              await setRouteBind({ route: FEAT_X });
              const result = await setRouteBindOfClone({
                cwd: repo,
                route: INCIDENT,
                caller: CALLER_BETA,
              });
              // compare real paths: a temp repo may sit behind a symlink (genTempDir on ci)
              expect(fs.realpathSync(result.pinPath)).toEqual(
                path.join(
                  fs.realpathSync(repo),
                  '.route',
                  '.seats',
                  'beta.route',
                ),
              );
              expect(fs.readFileSync(result.pinPath, 'utf-8')).toEqual(
                `${INCIDENT}\n`,
              );
              expect(
                fs.readFileSync(
                  path.join(path.dirname(result.pinPath), '.gitignore'),
                  'utf-8',
                ),
              ).toContain('*');

              expect(
                await getRouteBindByBranch(
                  { branch: null },
                  { caller: CALLER_BETA },
                ),
              ).toEqual({
                route: INCIDENT,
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
                await getRouteBindByBranch(
                  { branch: null },
                  { caller: CALLER_GAMMA },
                ),
              ).toEqual({
                route: FEAT_X,
              });
            }),
        );
      });

      when('[t1] beta drops its pin', () => {
        then(
          'beta reads the branch bind again, and a second drop is a no-op',
          async () =>
            withCwd({ cwd: repo }, async () => {
              expect(
                await delRouteBindOfClone({ cwd: repo, caller: CALLER_BETA }),
              ).toEqual({
                deleted: true,
              });
              expect(
                await delRouteBindOfClone({ cwd: repo, caller: CALLER_BETA }),
              ).toEqual({
                deleted: false,
              });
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
    },
  );

  given('[case2] a keyed driver under seat beta (#872)', () => {
    const repo = genRepoOfRoutes({ slug: 'bind-clone-key' });

    when('[t0] it has no pin of its own', () => {
      then('it reads no bind, never the branch bind', async () =>
        withCwd({ cwd: repo }, async () => {
          await setRouteBind({ route: FEAT_X });
          expect(
            await getRouteBindByBranch(
              { branch: null },
              { caller: CALLER_BETA_K1 },
            ),
          ).toBeNull();
        }),
      );
    });

    when('[t1] it pins the incident under its key', () => {
      then('the keyed pin is its own; the seat pin is untouched', async () =>
        withCwd({ cwd: repo }, async () => {
          const result = await setRouteBindOfClone({
            cwd: repo,
            route: INCIDENT,
            caller: CALLER_BETA_K1,
          });
          expect(path.basename(result.pinPath)).toEqual('beta.k1.route');
          expect(
            await getRouteBindByBranch(
              { branch: null },
              { caller: CALLER_BETA_K1 },
            ),
          ).toEqual({ route: INCIDENT });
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

    when('[t2] a key shaped as a path', () => {
      then('the read is refused, never used as a path', async () =>
        withCwd({ cwd: repo }, async () => {
          const error = await getError(
            getRouteBindByBranch(
              { branch: null },
              { caller: { seat: 'beta', key: '../x', keyValid: false } },
            ),
          );
          expect(error.message).toContain(
            'ROUTE_BIND_KEY=../x is not a driver key',
          );
        }),
      );
    });
  });

  given('[case3] the owner mark and the closed mark', () => {
    const repo = genRepoOfRoutes({ slug: 'bind-clone-owner' });

    when(
      '[t0] seat gamma binds a route whose owner mark names seat beta',
      () => {
        then('the bind is refused, and names who hands it over', async () =>
          withCwd({ cwd: repo }, async () => {
            fs.mkdirSync(path.join(repo, INCIDENT, '.route'), {
              recursive: true,
            });
            fs.writeFileSync(
              path.join(repo, INCIDENT, '.route', 'owner.serial'),
              'beta\n',
            );
            const error = await getError(
              setRouteBindOfClone({
                cwd: repo,
                route: INCIDENT,
                caller: CALLER_GAMMA,
              }),
            );
            expect(error.message).toContain(
              `route ${INCIDENT} is driven by seat beta, and this clone is seat gamma`,
            );
            expect(error.message).toContain('seat beta hands it over');
          }),
        );
      },
    );

    when('[t1] seat beta pins it, then the route closes', () => {
      then('the pin is no longer live; beta reads the branch bind', async () =>
        withCwd({ cwd: repo }, async () => {
          await setRouteBind({ route: FEAT_X });
          await setRouteBindOfClone({
            cwd: repo,
            route: INCIDENT,
            caller: CALLER_BETA,
          });
          fs.writeFileSync(path.join(repo, INCIDENT, '.closed'), '');
          const pin = await getRouteBindOfClone({
            cwd: repo,
            caller: CALLER_BETA,
          });
          expect(pin.route).toBeNull();
          expect(
            await getRouteBindByBranch(
              { branch: null },
              { caller: CALLER_BETA },
            ),
          ).toEqual({
            route: FEAT_X,
          });
          const error = await getError(
            setRouteBindOfClone({
              cwd: repo,
              route: INCIDENT,
              caller: CALLER_BETA,
            }),
          );
          expect(error.message).toContain(
            'is closed; a clone binds an open route',
          );
        }),
      );
    });
  });

  given(
    '[case4] a stone verb names a --route the clone is not bound to (#871)',
    () => {
      const repo = genRepoOfRoutes({ slug: 'bind-clone-assert' });

      when(
        '[t0] seat beta, pinned to feat-x, sets a stone of the incident',
        () => {
          then(
            'it is refused with the bind command to paste; the bound route passes',
            async () =>
              withCwd({ cwd: repo }, async () => {
                await setRouteBindOfClone({
                  cwd: repo,
                  route: FEAT_X,
                  caller: CALLER_BETA,
                });
                const error = await getError(
                  assertRouteIsBoundToClone(
                    { route: INCIDENT, verb: 'route.stone.set', cwd: repo },
                    { caller: CALLER_BETA, env: {} },
                  ),
                );
                expect(error.message).toContain(
                  `route.stone.set refused: route ${INCIDENT} is not the route this clone is bound to`,
                );
                expect(error.message).toContain(
                  `rhx route.bind.set --route ${INCIDENT}`,
                );

                await assertRouteIsBoundToClone(
                  { route: `${FEAT_X}/`, verb: 'route.stone.set', cwd: repo },
                  { caller: CALLER_BETA, env: {} },
                );
              }),
          );
        },
      );

      when('[t1] a shell with no seat and no key names any --route', () => {
        then('it passes: a shell is no clone', async () =>
          withCwd({ cwd: repo }, async () => {
            await assertRouteIsBoundToClone(
              { route: INCIDENT, verb: 'route.stone.set', cwd: repo },
              { caller: CALLER_SHELL, env: {} },
            );
          }),
        );
      });
    },
  );
});
