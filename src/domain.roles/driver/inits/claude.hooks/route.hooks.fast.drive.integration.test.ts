import { spawn, spawnSync } from 'child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'fs';
import * as path from 'path';
import { given, then, when } from 'test-fns';

import {
  asEnv,
  asPassage,
  asTally,
  BRANCH_FLAT,
  countOf,
  FAKE_STOCK,
  genRepo,
  genSandbox,
  HOOKS_DIR,
  hasStrace,
  percentile,
  ROUTE,
  run,
  STOCK_DRIVE,
  TALLY_FILE,
} from './.test/route.hooks.fast.fixture';

/**
 * .what = proves route.drive.nudge.fast.sh gives the output of stock `route.drive --when hook.*` on a
 *         fixture route (bound, pinned, unbound, stone open, all passed, blocked), delegates on every
 *         doubt, shares one stop-count lock with stock, and is cheap
 * .why = stock boots node on each session start and each turn end. the front keeps the nudge and
 *        drops the boot, so it may differ from stock in cost alone
 */

const FRONT = path.join(HOOKS_DIR, 'route.drive.nudge.fast.sh');
const WHENS = ['hook.onBoot', 'hook.onStop'] as const;

const front = (dir: string, when: string, env: Record<string, string> = {}) =>
  run({ argv: [FRONT, '--when', when], dir, env });
const stock = (dir: string, when: string, env: Record<string, string> = {}) =>
  run({ argv: [STOCK_DRIVE, '--when', when], dir, env });

const TWO_STONES = {
  '1.alpha': 'do the alpha work\nsecond line\n',
  '2.beta': 'do the beta work\n',
};

describe('route.drive.nudge.fast', () => {
  jest.setTimeout(600_000);

  given('[case1] parity with stock on a fixture route', () => {
    const CASES: Array<{
      name: string;
      build: () => string;
      env?: Record<string, string>;
    }> = [
      { name: 'unbound', build: () => genRepo({ bound: 'none' }) },
      {
        name: 'bound, first stone open, no passage',
        build: () => genRepo({ stones: TWO_STONES }),
      },
      {
        name: 'bound, second stone open after a pass',
        build: () =>
          genRepo({
            stones: TWO_STONES,
            passage: asPassage(['1.alpha', 'passed']),
          }),
      },
      {
        name: 'bound, second stone open, the first approved then passed',
        build: () =>
          genRepo({
            stones: TWO_STONES,
            passage: asPassage(
              ['1.alpha', 'arrived'],
              ['1.alpha', 'approved'],
              ['1.alpha', 'passed'],
            ),
          }),
      },
      {
        name: 'bound, the open stone arrived',
        build: () =>
          genRepo({
            stones: TWO_STONES,
            passage: asPassage(['1.alpha', 'passed'], ['2.beta', 'arrived']),
          }),
      },
      {
        name: 'bound, all passed',
        build: () =>
          genRepo({
            stones: TWO_STONES,
            passage: asPassage(['1.alpha', 'passed'], ['2.beta', 'passed']),
          }),
      },
      {
        name: 'bound, a stone rewound after its pass',
        build: () =>
          genRepo({
            stones: TWO_STONES,
            passage: asPassage(
              ['1.alpha', 'passed'],
              ['2.beta', 'passed'],
              ['2.beta', 'rewound'],
            ),
          }),
      },
      { name: 'bound, no stones at all', build: () => genRepo({ stones: {} }) },
      {
        name: 'bound, a src stone and a src.stone stone',
        build: () =>
          genRepo({
            stones: {},
            files: {
              [`${ROUTE}/1.one.src`]: 'src body\n',
              [`${ROUTE}/2.two.src.stone`]: 'two\n',
            },
          }),
      },
      {
        name: 'bound, a stone with a guard of artifacts and judges',
        build: () =>
          genRepo({
            stones: TWO_STONES,
            guards: {
              '1.alpha':
                'artifacts:\n  - $route/out.md\n\njudges:\n  - rhx route.stone.judge --stone $stone\n',
            },
          }),
      },
      {
        name: 'bound, a stone body with no final newline and a blank line',
        build: () => genRepo({ stones: { '1.alpha': 'first\n\nlast' } }),
      },
      {
        name: 'bound by the seat pin, no flag',
        build: () => genRepo({ bound: 'pin', stones: TWO_STONES }),
        env: { ROUTE_OWNER_SEAT: 's1' },
      },
      {
        name: 'a pin on a closed route falls to the branch flag',
        build: () =>
          genRepo({
            bound: 'pin',
            stones: TWO_STONES,
            files: {
              [`${ROUTE}/.closed`]: '',
              [`${ROUTE}/.route/.bind.${BRANCH_FLAT}.flag`]: '',
            },
          }),
        env: { ROUTE_OWNER_SEAT: 's1' },
      },
      {
        name: 'a pin owned by another seat falls to the branch flag',
        build: () =>
          genRepo({
            bound: 'pin',
            stones: TWO_STONES,
            files: {
              [`${ROUTE}/.route/owner.serial`]: 'other\n',
              [`${ROUTE}/.route/.bind.${BRANCH_FLAT}.flag`]: '',
            },
          }),
        env: { ROUTE_OWNER_SEAT: 's1' },
      },
    ];

    for (const when of WHENS)
      for (const one of CASES)
        then(
          `${when}: same exit, stdout, stderr, and files for: ${one.name}`,
          () => {
            const dirFront = one.build();
            const dirStock = one.build();
            const a = front(dirFront, when, one.env);
            const b = stock(dirStock, when, one.env);
            expect([a.exitCode, a.stdout, a.stderr]).toEqual([
              b.exitCode,
              b.stdout,
              b.stderr,
            ]);
            // the files stock writes, written alike
            expect(asTally(dirFront)).toEqual(asTally(dirStock));
          },
        );
  });

  given('[case2] an unbound branch', () => {
    for (const when of WHENS)
      describe(`[t0] a hook runs ${when}`, () => {
        then('the front and stock both say naught, exit 0', () => {
          const a = front(genRepo({ bound: 'none' }), when);
          const b = stock(genRepo({ bound: 'none' }), when);
          expect([a.exitCode, a.stdout, a.stderr]).toEqual([0, '', '']);
          expect([b.exitCode, b.stdout, b.stderr]).toEqual([0, '', '']);
        });
      });

    when('[t1] a hand run, with no hook flag', () => {
      then('stock still says that no route is bound', () => {
        const out = run({
          argv: [STOCK_DRIVE],
          dir: genRepo({ bound: 'none' }),
        });
        expect(out.stdout).toContain('dunno, route not bound');
        expect(out.exitCode).toEqual(0);
      });

      then(
        'the front hands a run with no hook flag to stock, which says it',
        () => {
          const sandbox = genSandbox({
            role: 'driver',
            skills: { 'route.drive': FAKE_STOCK },
          });
          const out = run({
            argv: [path.join(sandbox.hooksDir, 'route.drive.nudge.fast.sh')],
            dir: genRepo({ bound: 'none' }),
          });
          expect(out.stdout).toContain('STOCK-CALLED');
        },
      );
    });
  });

  given('[case3] the nudge, and the stop that blocks', () => {
    const sandbox = genSandbox({
      role: 'driver',
      skills: { 'route.drive': FAKE_STOCK },
    });
    const alone = path.join(sandbox.hooksDir, 'route.drive.nudge.fast.sh');
    const runAlone = (
      dir: string,
      when: string,
      env: Record<string, string> = {},
    ) => run({ argv: [alone, '--when', when], dir, env });

    when('[t0] a session starts on an open stone', () => {
      then('the front prints the nudge, exit 0, with no stock call', () => {
        const out = runAlone(genRepo({ stones: TWO_STONES }), 'hook.onBoot');
        expect(out.exitCode).toEqual(0);
        expect(out.stdout).toContain('🗿 route.drive');
        expect(out.stdout).toContain('stone = 1.alpha');
        expect(out.stdout).toContain(
          'rhx route.stone.set --stone 1.alpha --as passed',
        );
        expect(out.stdout).not.toContain('STOCK-CALLED');
      });
    });

    when('[t1] the turn ends on an open stone', () => {
      then(
        'exit 2, the nudge on stdout and on stderr, the count bumped',
        () => {
          const dir = genRepo({ stones: TWO_STONES });
          const out = runAlone(dir, 'hook.onStop');
          expect(out.exitCode).toEqual(2);
          expect(out.stdout).toContain('stone = 1.alpha');
          expect(out.stderr).toEqual(out.stdout);
          expect(asTally(dir).blockers).toEqual(TALLY_FILE(1, '1.alpha'));
        },
      );

      then('the lock is gone once the count lands', () => {
        const dir = genRepo({ stones: TWO_STONES });
        runAlone(dir, 'hook.onStop');
        expect(
          existsSync(
            path.join(dir, ROUTE, '.route', '.drive.blockers.latest.json.lock'),
          ),
        ).toEqual(false);
      });
    });

    when('[t2] the turn ends on a complete route, or an unbound branch', () => {
      then('exit 0, silent, no count', () => {
        const done = genRepo({
          stones: TWO_STONES,
          passage: asPassage(['1.alpha', 'passed'], ['2.beta', 'passed']),
        });
        const out = runAlone(done, 'hook.onStop');
        expect([out.exitCode, out.stdout, out.stderr]).toEqual([0, '', '']);
        expect(asTally(done).blockers).toEqual(null);
        const none = runAlone(genRepo({ bound: 'none' }), 'hook.onStop');
        expect([none.exitCode, none.stdout, none.stderr]).toEqual([0, '', '']);
      });
    });

    when('[t3] the count is seeded near the tea and drum thresholds', () => {
      for (const seed of [4, 5, 6])
        then(
          `seed ${seed}: the same text as stock (tea past 5, drum from 7)`,
          () => {
            const files = {
              [`${ROUTE}/.route/.drive.blockers.latest.json`]: TALLY_FILE(
                seed,
                '1.alpha',
              ),
            };
            const dirFront = genRepo({ stones: TWO_STONES, files });
            const dirStock = genRepo({ stones: TWO_STONES, files });
            const a = front(dirFront, 'hook.onStop');
            const b = stock(dirStock, 'hook.onStop');
            expect([a.exitCode, a.stdout, a.stderr]).toEqual([
              b.exitCode,
              b.stdout,
              b.stderr,
            ]);
            expect(asTally(dirFront).blockers).toEqual(
              asTally(dirStock).blockers,
            );
            expect(a.stdout.includes('tea first')).toEqual(seed >= 5);
            expect(a.stdout.includes('walk the way')).toEqual(seed >= 6);
          },
        );
    });

    when('[t4] a review subprocess runs the hook', () => {
      then('the front stays silent, exit 0, no count', () => {
        const dir = genRepo({ stones: TWO_STONES });
        const out = runAlone(dir, 'hook.onStop', {
          RHACHET_REVIEW_SUBPROCESS: '1',
        });
        expect([out.exitCode, out.stdout, out.stderr]).toEqual([0, '', '']);
        expect(asTally(dir).blockers).toEqual(null);
      });
    });
  });

  given('[case4] doubt: the front delegates, and writes no count', () => {
    const sandbox = genSandbox({
      role: 'driver',
      skills: { 'route.drive': FAKE_STOCK },
    });
    const alone = path.join(sandbox.hooksDir, 'route.drive.nudge.fast.sh');
    const DOUBT: Array<{
      name: string;
      build: () => string;
      env?: Record<string, string>;
    }> = [
      {
        name: 'a blocked stone that waits on approval',
        build: () =>
          genRepo({
            stones: TWO_STONES,
            passage: [
              { stone: '1.alpha', status: 'blocked', blocker: 'approval' },
            ],
          }),
      },
      {
        name: 'a malfunction',
        build: () =>
          genRepo({
            stones: TWO_STONES,
            passage: asPassage(['1.alpha', 'malfunction']),
          }),
      },
      {
        name: 'an exhausted stone',
        build: () =>
          genRepo({
            stones: TWO_STONES,
            passage: asPassage(['1.alpha', 'exhausted']),
          }),
      },
      {
        name: 'an open stone approved, not passed',
        build: () =>
          genRepo({
            stones: TWO_STONES,
            passage: asPassage(['1.alpha', 'approved']),
          }),
      },
      {
        name: 'an open stone in dispute',
        build: () =>
          genRepo({
            stones: TWO_STONES,
            passage: asPassage(['1.alpha', 'disputed']),
          }),
      },
      {
        name: 'a guard that names a brain',
        build: () =>
          genRepo({
            stones: TWO_STONES,
            guards: { '1.alpha': 'brain:\n  choice: x\n' },
          }),
      },
      {
        name: 'a guard that protects a path',
        build: () =>
          genRepo({
            stones: TWO_STONES,
            guards: { '1.alpha': 'protect:\n  - src/**\n' },
          }),
      },
      {
        name: 'a peer review given of the open stone',
        build: () =>
          genRepo({
            stones: TWO_STONES,
            files: {
              [`${ROUTE}/.reviews/peer/1.alpha._.review.i001.abc.r001._.given.by_peer.x.md`]:
                'x',
            },
          }),
      },
      {
        name: 'an inflight watermark',
        build: () =>
          genRepo({
            stones: TWO_STONES,
            files: {
              [`${ROUTE}/.route/inflight.json`]:
                '{"stone":"1.alpha","what":"x"}',
            },
          }),
      },
      {
        name: 'a torn passage line',
        build: () =>
          genRepo({
            stones: TWO_STONES,
            files: {
              [`${ROUTE}/.route/passage.jsonl`]: '{"stone":"1.alpha","stat\n',
            },
          }),
      },
      {
        name: 'a stone name twice (a.stone and a.src)',
        build: () =>
          genRepo({
            stones: { '1.a': 'x' },
            files: { [`${ROUTE}/1.a.src`]: 'y' },
          }),
      },
      {
        name: 'two flags bound to one branch',
        build: () =>
          genRepo({
            stones: TWO_STONES,
            files: { '.route/v2/.route/.bind.fx.route-fast.flag': '' },
          }),
      },
      {
        name: 'an odd tally file',
        build: () =>
          genRepo({
            stones: TWO_STONES,
            files: {
              [`${ROUTE}/.route/.drive.blockers.latest.json`]: 'banana',
            },
          }),
      },
      {
        name: 'a tally file with a brain record',
        build: () =>
          genRepo({
            stones: TWO_STONES,
            files: {
              [`${ROUTE}/.route/.drive.blockers.latest.json`]:
                '{\n  "count": 1,\n  "stone": "1.alpha",\n  "brain": {"slug":"x","effort":null,"stone":"1.alpha"}\n}',
            },
          }),
      },
      {
        name: 'the count past the cutoff (21 + 1)',
        build: () =>
          genRepo({
            stones: TWO_STONES,
            files: {
              [`${ROUTE}/.route/.drive.blockers.latest.json`]: TALLY_FILE(
                21,
                '1.alpha',
              ),
            },
          }),
      },
      {
        name: 'a stop-count lock already taken',
        build: () =>
          genRepo({
            stones: TWO_STONES,
            files: {
              [`${ROUTE}/.route/.drive.blockers.latest.json.lock`]: '1\n',
            },
          }),
      },
      {
        name: 'a pin that cannot be read',
        build: () =>
          genRepo({
            bound: 'none',
            stones: TWO_STONES,
            files: { '.route/.seats/s1.route/keep': '' },
          }),
        env: { ROUTE_OWNER_SEAT: 's1' },
      },
    ];

    for (const one of DOUBT)
      then(`delegates: ${one.name}`, () => {
        const dir = one.build();
        const before = asTally(dir).blockers;
        const out = run({
          argv: [alone, '--when', 'hook.onStop'],
          dir,
          env: one.env,
        });
        expect(out.stdout).toContain('STOCK-CALLED --when hook.onStop');
        expect(asTally(dir).blockers).toEqual(before);
      });

    for (const when of WHENS)
      then(
        `${when}: a doubt runs the installed stock skill, and the result is stock's own`,
        () => {
          const build = () =>
            genRepo({
              stones: TWO_STONES,
              passage: asPassage(['1.alpha', 'blocked']),
            });
          const a = front(build(), when);
          const b = stock(build(), when);
          expect([a.exitCode, a.stdout, a.stderr]).toEqual([
            b.exitCode,
            b.stdout,
            b.stderr,
          ]);
          expect(a.stdout).toContain('halted, stone marked blocked');
        },
      );

    then('args other than --when hook.onBoot|onStop are delegated', () => {
      const out = run({
        argv: [alone, '--route', ROUTE],
        dir: genRepo({ stones: TWO_STONES }),
      });
      expect(out.stdout).toContain('STOCK-CALLED --route');
    });

    then('a detached head is delegated', () => {
      const dir = genRepo({ stones: TWO_STONES });
      writeFileSync(
        path.join(dir, '.git', 'HEAD'),
        '0123456789abcdef0123456789abcdef01234567\n',
      );
      const out = run({ argv: [alone, '--when', 'hook.onBoot'], dir });
      expect(out.stdout).toContain('STOCK-CALLED');
    });
  });

  given(
    '[case5] two stops at the same instant, one lock file shared with stock',
    () => {
      const sandbox = genSandbox({
        role: 'driver',
        skills: { 'route.drive': 'echo d >> delegated.log' },
      });
      const alone = path.join(sandbox.hooksDir, 'route.drive.nudge.fast.sh');

      when('[t3] eight fronts stop at once on one route', () => {
        then(
          'each either claims the lock and bumps the count, or finds it taken and delegates: none lost, none doubled',
          async () => {
            const dir = genRepo({
              stones: TWO_STONES,
              passage: asPassage(['1.alpha', 'passed']),
            });
            await Promise.all(
              Array.from(
                { length: 8 },
                () =>
                  new Promise<void>((done) => {
                    const child = spawn(
                      'bash',
                      [alone, '--when', 'hook.onStop'],
                      {
                        cwd: dir,
                        env: asEnv(dir),
                        stdio: 'ignore',
                      },
                    );
                    child.on('close', () => done());
                  }),
              ),
            );
            const tally = asTally(dir).blockers ?? '';
            const count = Number(/"count": (\d+)/.exec(tally)?.[1] ?? 0);
            const delegated = existsSync(path.join(dir, 'delegated.log'))
              ? readFileSync(path.join(dir, 'delegated.log'), 'utf-8')
                  .split('\n')
                  .filter(Boolean).length
              : 0;
            expect(count + delegated).toEqual(8);
            expect(count).toBeGreaterThanOrEqual(1);
            expect(
              existsSync(
                path.join(
                  dir,
                  ROUTE,
                  '.route',
                  '.drive.blockers.latest.json.lock',
                ),
              ),
            ).toEqual(false);
          },
        );
      });

      when('[t4] a front and stock count on one route, in turn', () => {
        then('the count moves once for each, whoever goes first', () => {
          const dir = genRepo({
            stones: TWO_STONES,
            passage: asPassage(['1.alpha', 'passed']),
          });
          front(dir, 'hook.onStop');
          stock(dir, 'hook.onStop');
          front(dir, 'hook.onStop');
          expect(asTally(dir).blockers).toEqual(TALLY_FILE(3, '2.beta'));
        });
      });

      when('[t5] a front finds the claim taken by a live peer', () => {
        then('it delegates, and writes no count', () => {
          const dir = genRepo({
            stones: TWO_STONES,
            passage: asPassage(['1.alpha', 'passed']),
          });
          const lock = path.join(
            dir,
            ROUTE,
            '.route',
            '.drive.blockers.latest.json.lock',
          );
          mkdirSync(path.dirname(lock), { recursive: true });
          // the peer is a shell that owns the claim for a moment, then lets go
          const peer = spawn(
            'bash',
            ['-c', `echo $$ > "${lock}"; sleep 0.5; rm -f "${lock}"`],
            { stdio: 'ignore' },
          );
          spawnSync('sleep', ['0.1']);
          const out = run({ argv: [alone, '--when', 'hook.onStop'], dir });
          peer.kill('SIGKILL');
          expect(out.stdout).toEqual('');
          expect(existsSync(path.join(dir, 'delegated.log'))).toEqual(true);
          expect(asTally(dir).blockers).toEqual(null);
        });
      });
    },
  );

  given(
    '[case6] the reminder daemon of an enrolled seat (RHACHET_CLONE_SERIAL)',
    () => {
      const SERIAL = 'abc123-0000';
      const HANDLE = `${ROUTE}/.route/daemon.of=reminder-driveon.session=~40~3a${SERIAL}`;
      const env = { RHACHET_CLONE_SERIAL: SERIAL };
      const sandbox = genSandbox({
        role: 'driver',
        skills: { 'route.drive': FAKE_STOCK },
      });
      const alone = path.join(sandbox.hooksDir, 'route.drive.nudge.fast.sh');
      const runAlone = (dir: string, when: string) =>
        run({ argv: [alone, '--when', when], dir, env });

      then(
        'open stone, last entry live, no live daemon: stock runs (it spawns one)',
        () => {
          const dir = genRepo({
            stones: TWO_STONES,
            passage: asPassage(['1.alpha', 'passed']),
          });
          expect(runAlone(dir, 'hook.onBoot').stdout).toContain('STOCK-CALLED');
        },
      );

      then(
        'open stone, no passage yet (not a live drive), no daemon: the front answers',
        () => {
          const out = runAlone(genRepo({ stones: TWO_STONES }), 'hook.onBoot');
          expect(out.stdout).toContain('stone = 1.alpha');
          expect(out.stdout).not.toContain('STOCK-CALLED');
        },
      );

      then('complete route, no daemon: silent', () => {
        const dir = genRepo({
          stones: TWO_STONES,
          passage: asPassage(['1.alpha', 'passed'], ['2.beta', 'passed']),
        });
        const out = runAlone(dir, 'hook.onStop');
        expect([out.exitCode, out.stdout]).toEqual([0, '']);
      });

      then(
        'complete route, a stale pid file (the process is gone): silent',
        () => {
          const dir = genRepo({
            stones: TWO_STONES,
            passage: asPassage(['1.alpha', 'passed'], ['2.beta', 'passed']),
            files: { [`${HANDLE}.pid`]: '2147483000\n' },
          });
          const out = runAlone(dir, 'hook.onStop');
          expect([out.exitCode, out.stdout]).toEqual([0, '']);
        },
      );

      then(
        'a live daemon on an open stone: the nudge; on a complete route, or beside a crash breaker: stock',
        () => {
          const dir = genRepo({
            stones: TWO_STONES,
            passage: asPassage(['1.alpha', 'passed']),
          });
          // a decoy daemon whose cmdline names the reminder
          const child = spawn(
            'bash',
            ['-c', 'exec -a route.reminder.daemon sleep 60'],
            { stdio: 'ignore' },
          );
          try {
            writeFileSync(path.join(dir, `${HANDLE}.pid`), `${child.pid}\n`);
            const open = runAlone(dir, 'hook.onBoot');
            expect(open.exitCode).toEqual(0);
            expect(open.stdout).toContain('stone = 2.beta');
            expect(open.stdout).not.toContain('STOCK-CALLED');
            const done = genRepo({
              stones: TWO_STONES,
              passage: asPassage(['1.alpha', 'passed'], ['2.beta', 'passed']),
              files: { [`${HANDLE}.pid`]: `${child.pid}\n` },
            });
            expect(runAlone(done, 'hook.onStop').stdout).toContain(
              'STOCK-CALLED',
            );
            const crashed = genRepo({
              stones: TWO_STONES,
              passage: asPassage(['1.alpha', 'passed']),
              files: {
                [`${HANDLE}.pid`]: `${child.pid}\n`,
                [`${HANDLE}.crashes`]: '1',
              },
            });
            expect(runAlone(crashed, 'hook.onBoot').stdout).toContain(
              'STOCK-CALLED',
            );
          } finally {
            child.kill('SIGKILL');
          }
        },
      );
    },
  );

  given('[case10] a pinned clone', () => {
    const INCIDENT = '.route/incident.load-root-cause';
    const FEAT = '.behavior/v2026_11_20.feat-x';
    const build = () =>
      genRepo({
        bound: 'none',
        files: {
          [`${INCIDENT}/1.diagnose.stone`]: 'diagnose the load\n',
          [`${FEAT}/2.plan.stone`]: 'plan the feature\n',
          [`${FEAT}/.route/.bind.${BRANCH_FLAT}.flag`]: '',
          '.route/.seats/beta.route': `${INCIDENT}\n`,
        },
      });

    when('[t1] the session of clone beta starts', () => {
      then(
        'the front nudges the incident route, not the branch route, as stock does',
        () => {
          const env = { ROUTE_OWNER_SEAT: 'beta' };
          const a = front(build(), 'hook.onBoot', env);
          const b = stock(build(), 'hook.onBoot', env);
          expect(a.stdout).toContain(`route = ${INCIDENT}`);
          expect(a.stdout).toContain('stone = 1.diagnose');
          expect([a.exitCode, a.stdout, a.stderr]).toEqual([
            b.exitCode,
            b.stdout,
            b.stderr,
          ]);
        },
      );
    });

    when('[t2] a human shell with no seat starts a session', () => {
      then('the front nudges the branch route, as stock does', () => {
        const a = front(build(), 'hook.onBoot');
        const b = stock(build(), 'hook.onBoot');
        expect(a.stdout).toContain(`route = ${FEAT}`);
        expect([a.exitCode, a.stdout, a.stderr]).toEqual([
          b.exitCode,
          b.stdout,
          b.stderr,
        ]);
      });
    });

    when('[t3] the pin of beta cannot be read', () => {
      then('the front delegates, and stock decides', () => {
        const sandbox = genSandbox({
          role: 'driver',
          skills: { 'route.drive': FAKE_STOCK },
        });
        const dir = genRepo({
          bound: 'none',
          files: { '.route/.seats/beta.route/keep': '' },
        });
        const out = run({
          argv: [
            path.join(sandbox.hooksDir, 'route.drive.nudge.fast.sh'),
            '--when',
            'hook.onBoot',
          ],
          dir,
          env: { ROUTE_OWNER_SEAT: 'beta' },
        });
        expect(out.stdout).toContain('STOCK-CALLED');
      });
    });

    when('[t4] the hook runs with a key set', () => {
      then(
        'the key is read, as stock reads it: no pin of its own, no nudge',
        () => {
          const env = { ROUTE_OWNER_SEAT: 'beta', ROUTE_BIND_KEY: 'k9' };
          const a = front(build(), 'hook.onBoot', env);
          const b = stock(build(), 'hook.onBoot', env);
          expect(a.stdout).toEqual('');
          expect([a.exitCode, a.stdout, a.stderr]).toEqual([
            b.exitCode,
            b.stdout,
            b.stderr,
          ]);
        },
      );
    });
  });

  given('[case2b] the stock skill beside the front is absent', () => {
    const sandbox = genSandbox({ role: 'driver' });
    const alone = path.join(sandbox.hooksDir, 'route.drive.nudge.fast.sh');

    when('[t3] a call needs the stock skill', () => {
      then(
        'the front exits 1 with the malfunction header that names the fix',
        () => {
          // `--help` is no hook shape, so the front must delegate, whatever the route has
          // .note = a driver wall (a `blocked` with no blocker) is served by the front itself, so
          //         it never needs stock; the args are the one input that always does
          const dir = genRepo({ stones: TWO_STONES });
          const out = run({ argv: [alone, '--help'], dir });
          expect(out.exitCode).toEqual(1);
          expect(out.stdout).toEqual('');
          expect(out.stderr).toEqual(
            [
              '💥 MalfunctionError: route.drive front found no stock skill',
              '   ├─ expected = .agent/repo=bhrain/role=driver/skills/route.drive.sh',
              '   ├─ this hook did not run',
              '   └─ fix',
              '      ├─ in rhachet-roles-bhrain: npm run build',
              '      └─ in a consumer repo: rhx upgrade',
              '',
            ].join('\n'),
          );
        },
      );
    });

    when('[t4] a call needs no stock skill', () => {
      then('the front still answers: the nudge on an open stone', () => {
        const out = run({
          argv: [alone, '--when', 'hook.onBoot'],
          dir: genRepo({ stones: TWO_STONES }),
        });
        expect(out.exitCode).toEqual(0);
        expect(out.stdout).toContain('stone = 1.alpha');
      });
    });
  });

  given('[case7] the counts and the cost', () => {
    then(
      'starts and forks per call, with a fake stock skill beside the front',
      () => {
        if (!hasStrace) return;
        const sandbox = genSandbox({
          role: 'driver',
          skills: { 'route.drive': FAKE_STOCK },
        });
        const alone = path.join(sandbox.hooksDir, 'route.drive.nudge.fast.sh');
        const pinned = genRepo({
          bound: 'pin',
          stones: TWO_STONES,
          passage: asPassage(['1.alpha', 'passed'], ['2.beta', 'passed']),
        });
        const counts = {
          openBoot: countOf({
            argv: [alone, '--when', 'hook.onBoot'],
            dir: genRepo({ stones: TWO_STONES }),
          }),
          openStop: countOf({
            argv: [alone, '--when', 'hook.onStop'],
            dir: genRepo({ stones: TWO_STONES }),
          }),
          pinnedCompleteStop: countOf({
            argv: [alone, '--when', 'hook.onStop'],
            dir: pinned,
            env: { ROUTE_OWNER_SEAT: 's1' },
          }),
        };
        // a pinned seat reads one pin and forks naught but the file reads of bash itself
        expect(counts.pinnedCompleteStop.starts).toEqual(0);
        expect(counts.pinnedCompleteStop.forks).toEqual(0);
        // an open stone at boot prints in bash, after one find for the branch flag
        expect(counts.openBoot.starts).toBeLessThanOrEqual(1);
        // a stop on an open stone adds the count write: the mv, and the find for the branch flag
        expect(counts.openStop.starts).toBeLessThanOrEqual(3);
      },
    );

    then('the front beats stock on median wall', () => {
      const sandbox = genSandbox({
        role: 'driver',
        skills: { 'route.drive': FAKE_STOCK },
      });
      const alone = path.join(sandbox.hooksDir, 'route.drive.nudge.fast.sh');
      const dir = genRepo({
        stones: TWO_STONES,
        passage: asPassage(['1.alpha', 'passed']),
      });
      const fronts = [0, 1, 2, 3, 4, 5].map(
        () => run({ argv: [alone, '--when', 'hook.onBoot'], dir }).wallMs,
      );
      const stocks = [0, 1, 2].map(
        () =>
          stock(
            genRepo({
              stones: TWO_STONES,
              passage: asPassage(['1.alpha', 'passed']),
            }),
            'hook.onBoot',
          ).wallMs,
      );
      expect(percentile(fronts, 0.5)).toBeLessThan(percentile(stocks, 0.5));
    });
  });
});
