import { genTempDir, given, then, useBeforeAll, when } from 'test-fns';

import * as fs from 'node:fs/promises';
import * as path from 'node:path';
import { setInstinctOfToggle } from '../setInstinctOfToggle';
import { asInstinctDaemonPaths } from './asInstinctDaemonPaths';
import { getOneInstinctDaemonRecord } from './getOneInstinctDaemonRecord';
import { INSTINCT_DAEMON_LIMITS } from './INSTINCT_DAEMON_LIMITS';
import type {
  InstinctDaemonOwner,
  InstinctDaemonSession,
} from './InstinctDaemonRecord';
import { runInstinctDaemon } from './runInstinctDaemon';
import type { InstinctDaemonSay } from './setInstinctDaemonOutboxSaid';
import { setInstinctDaemonRecord } from './setInstinctDaemonRecord';
import type { InstinctDaemonAsk } from './stepInstinctDaemonTick';

const ROLE_LINK = '.agent/repo=bhrain/role=skeptic';
const ASSETS = path.join(__dirname, '..', '.test', 'assets');
const VERSION = '0.0.1-test';
const START = new Date('2026-11-29T12:00:00.000Z');

// a quiet span six times the old ten-minute idle window, which a daemon must now outlive
const QUIET_SPAN_MS = 3_600_000;

const line = (type: 'user' | 'assistant', text: string, at: string): string =>
  JSON.stringify({
    type,
    timestamp: at,
    message: { role: type, content: [{ type: 'text', text }] },
  });

/**
 * .what = a temp home, and optionally one watched session of a repo whose skeptic is on
 */
const genScene = async (input: {
  isSessionWatched: boolean;
  cloneAddr: string | null;
}): Promise<{ home: string; repoRoot: string | null }> => {
  const home = genTempDir({ slug: 'instinct-daemon-run' });
  const paths = asInstinctDaemonPaths({ home });
  await fs.mkdir(paths.dir, { recursive: true });
  if (!input.isSessionWatched) return { home, repoRoot: null };

  const repoRoot = genTempDir({ slug: 'instinct-daemon-run-repo' });
  await fs.mkdir(path.join(repoRoot, ROLE_LINK, 'briefs', 'instincts'), {
    recursive: true,
  });
  await fs.cp(
    path.join(ASSETS, 'instincts', 'instincts.yml'),
    path.join(repoRoot, ROLE_LINK, 'briefs', 'instincts', 'instincts.yml'),
  );
  await fs.mkdir(path.join(repoRoot, '.claude'), { recursive: true });
  await fs.writeFile(path.join(repoRoot, '.claude', 'settings.json'), '{}\n');
  await setInstinctOfToggle({
    repoRoot,
    role: 'skeptic',
    as: 'enabled',
    to: null,
  });
  const transcriptPath = path.join(repoRoot, 'session.jsonl');
  await fs.writeFile(
    transcriptPath,
    `${line('user', 'is the cache warm?', '2026-11-29T11:00:00.000Z')}\n${line('assistant', 'the cache is warm.', '2026-11-29T11:00:05.000Z')}\n`,
  );
  const session: InstinctDaemonSession = {
    schema: 1,
    sessionKey: 'sess-run',
    transcriptPath,
    repoRoot,
    roles: ['skeptic'],
    brainEnv: null,
    cloneAddr: input.cloneAddr,
    version: VERSION,
    generation: 1,
  };
  await setInstinctDaemonRecord({
    path: paths.sessionOf({ sessionKey: 'sess-run' }),
    record: session,
  });
  return { home, repoRoot };
};

/**
 * .what = a clock that a fake sleep advances, so the loop crosses its idle window at once
 */
const genClock = (): {
  now: () => Date;
  sleep: (ms: number) => Promise<void>;
} => {
  const clock = { at: START.getTime() };
  return {
    now: () => new Date(clock.at),
    sleep: async (ms) => {
      clock.at += ms;
    },
  };
};

const askVerdict: InstinctDaemonAsk = async (input) => ({
  text: `🫧 ${input.instinct.slug}: one concern`,
  citesOutsideGlob: [],
  isBrainFaulted: false,
  isBrainAsked: true,
});

describe('runInstinctDaemon', () => {
  given('[case1] no session watched', () => {
    const scene = useBeforeAll(() =>
      genScene({ isSessionWatched: false, cloneAddr: null }),
    );

    when('[t0] the daemon runs', () => {
      const run = useBeforeAll(() =>
        runInstinctDaemon(
          { home: scene.home, version: VERSION, pid: process.pid },
          genClock(),
        ),
      );

      then('it exits not-owed after one tick', () => {
        expect(run).toEqual({ exit: 'not-owed', ticks: 1 });
      });

      then('it releases its owner record', async () => {
        const owner = asInstinctDaemonPaths({ home: scene.home }).ownerOf({
          version: VERSION,
        });
        await expect(fs.stat(owner)).rejects.toThrow();
      });

      then('the log names the exit', async () => {
        const log = await fs.readFile(
          asInstinctDaemonPaths({ home: scene.home }).log,
          'utf-8',
        );
        expect(log).toContain('exit not-owed after 1 ticks');
      });

      then('the log opens with one boot line', async () => {
        const log = await fs.readFile(
          asInstinctDaemonPaths({ home: scene.home }).log,
          'utf-8',
        );
        expect(log.split('\n')[0]).toMatch(/^.*boot started /);
        expect(log.match(/boot started/g)).toHaveLength(1);
      });
    });
  });

  given(
    '[case1b] a watched session on a host where the daemon cannot say',
    () => {
      const scene = useBeforeAll(() =>
        genScene({ isSessionWatched: true, cloneAddr: '@:clone' }),
      );

      when('[t0] the daemon runs', () => {
        const run = useBeforeAll(() =>
          runInstinctDaemon(
            { home: scene.home, version: VERSION, pid: process.pid },
            {
              ...genClock(),
              ask: askVerdict,
              bootFault: async () => 'rhx is not on PATH',
            },
          ),
        );

        then('it exits boot-fault before any tick', () => {
          expect(run).toEqual({ exit: 'boot-fault', ticks: 0 });
        });

        then('it never claims the version', async () => {
          const owner = asInstinctDaemonPaths({ home: scene.home }).ownerOf({
            version: VERSION,
          });
          await expect(fs.stat(owner)).rejects.toThrow();
        });

        then('the log names the fault', async () => {
          const log = await fs.readFile(
            asInstinctDaemonPaths({ home: scene.home }).log,
            'utf-8',
          );
          expect(log).toContain('boot-fault rhx is not on PATH');
        });
      });
    },
  );

  given('[case2] another live daemon owns the version', () => {
    const scene = useBeforeAll(async () => {
      const built = await genScene({ isSessionWatched: true, cloneAddr: null });
      const owner: InstinctDaemonOwner = {
        schema: 1,
        version: VERSION,
        pid: process.pid + 1,
        heartbeatAt: START.toJSON(),
        generation: 1,
      };
      await setInstinctDaemonRecord({
        path: asInstinctDaemonPaths({ home: built.home }).ownerOf({
          version: VERSION,
        }),
        record: owner,
      });
      return built;
    });

    when('[t0] the daemon runs', () => {
      then('it exits owner-lost before any tick', async () => {
        const run = await runInstinctDaemon(
          { home: scene.home, version: VERSION, pid: process.pid },
          { ...genClock(), ask: askVerdict },
        );
        expect(run).toEqual({ exit: 'owner-lost', ticks: 0 });
      });
    });
  });

  given('[case3] the state dir was removed', () => {
    const scene = useBeforeAll(async () => {
      const built = await genScene({
        isSessionWatched: false,
        cloneAddr: null,
      });
      await fs.rm(asInstinctDaemonPaths({ home: built.home }).dir, {
        recursive: true,
        force: true,
      });
      return built;
    });

    when('[t0] the daemon runs', () => {
      then('it exits state-gone before any tick', async () => {
        const run = await runInstinctDaemon(
          { home: scene.home, version: VERSION, pid: process.pid },
          genClock(),
        );
        expect(run).toEqual({ exit: 'state-gone', ticks: 0 });
      });
    });
  });

  given(
    '[case3a] a watched session, and the worktree the daemon was spawned from is gone',
    () => {
      const scene = useBeforeAll(() =>
        genScene({ isSessionWatched: true, cloneAddr: null }),
      );

      when('[t0] the daemon runs', () => {
        const run = useBeforeAll(async () => {
          const asked: string[] = [];
          const result = await runInstinctDaemon(
            { home: scene.home, version: VERSION, pid: process.pid },
            {
              ...genClock(),
              ask: async (input) => {
                asked.push(input.instinct.slug);
                return askVerdict(input);
              },
              homeFound: () => false,
            },
          );
          return { result, asked };
        });

        then('it exits home-lost before it asks any brain', () => {
          expect(run.result).toEqual({ exit: 'home-lost', ticks: 0 });
          expect(run.asked).toEqual([]);
        });

        then(
          'it releases its owner record, so a live seat respawns one at once',
          async () => {
            const owner = asInstinctDaemonPaths({ home: scene.home }).ownerOf({
              version: VERSION,
            });
            await expect(fs.stat(owner)).rejects.toThrow();
          },
        );

        then('the log names the exit', async () => {
          const log = await fs.readFile(
            asInstinctDaemonPaths({ home: scene.home }).log,
            'utf-8',
          );
          expect(log).toContain('exit home-lost after 0 ticks');
        });
      });
    },
  );

  given('[case3b] an owner record that cannot be written', () => {
    const scene = useBeforeAll(async () => {
      const built = await genScene({
        isSessionWatched: false,
        cloneAddr: null,
      });
      // a dir where the owner file belongs: every tick's owner beat faults
      await fs.mkdir(
        asInstinctDaemonPaths({ home: built.home }).ownerOf({
          version: VERSION,
        }),
        { recursive: true },
      );
      return built;
    });

    when('[t0] the daemon runs', () => {
      const run = useBeforeAll(() =>
        runInstinctDaemon(
          { home: scene.home, version: VERSION, pid: process.pid },
          genClock(),
        ),
      );

      then('it exits tick-fault at the bound, never a crash', () => {
        expect(run).toEqual({ exit: 'tick-fault', ticks: 0 });
      });

      then('the log names each fault, then the exit', async () => {
        const log = await fs.readFile(
          asInstinctDaemonPaths({ home: scene.home }).log,
          'utf-8',
        );
        const faults = log
          .split('\n')
          .filter(
            (each) => /\btick-fault \S/.test(each) && !/exit /.test(each),
          );
        expect(faults).toHaveLength(INSTINCT_DAEMON_LIMITS.tickFaultsToExit);
        expect(log).toContain('exit tick-fault after 0 ticks');
      });
    });
  });

  given('[case4] a watched session with a due turn and a live clone', () => {
    const scene = useBeforeAll(() =>
      genScene({ isSessionWatched: true, cloneAddr: '@:clone' }),
    );

    when(
      '[t0] the daemon runs, quiet for an hour, then the skeptic is switched off',
      () => {
        const run = useBeforeAll(async () => {
          const said: string[] = [];
          const say: InstinctDaemonSay = async (input) => {
            said.push(input.what);
            return { reached: true };
          };

          // a clock that, an hour after the start, switches the repo's skeptic off: the one
          // event that takes the daemon's work away
          const clock = genClock();
          const toggleAt = START.getTime() + QUIET_SPAN_MS;
          const sleep = async (ms: number) => {
            await clock.sleep(ms);
            if (clock.now().getTime() < toggleAt) return;
            await setInstinctOfToggle({
              repoRoot: scene.repoRoot!,
              role: 'skeptic',
              as: 'disabled',
              to: null,
            });
          };
          const result = await runInstinctDaemon(
            { home: scene.home, version: VERSION, pid: process.pid },
            { now: clock.now, sleep, ask: askVerdict, say },
          );
          return { ...result, said };
        });

        then('it judges the turn and says each verdict into the clone', () => {
          expect(run.said.length).toBeGreaterThan(0);
          run.said.forEach((text) => expect(text).toContain('one concern'));
        });

        then(
          'it stays alive through the quiet hour, and exits only once no work is owed',
          () => {
            expect(run.exit).toEqual('not-owed');
            expect(run.ticks).toBeGreaterThanOrEqual(
              QUIET_SPAN_MS / INSTINCT_DAEMON_LIMITS.tickMs,
            );
          },
        );

        then('the log holds the ask, the say, and the exit', async () => {
          const log = await fs.readFile(
            asInstinctDaemonPaths({ home: scene.home }).log,
            'utf-8',
          );
          expect(log).toContain('asked sess-run skeptic.');
          expect(log).toContain('say.said sess-run');
          expect(log).toContain('exit not-owed after');
          expect(log).not.toContain('exit idle');
        });

        then('each log line opens with the injected clock stamp', async () => {
          const log = await fs.readFile(
            asInstinctDaemonPaths({ home: scene.home }).log,
            'utf-8',
          );
          const lines = log.split('\n').filter(Boolean);
          expect(lines.length).toBeGreaterThan(0);
          lines.forEach((each) =>
            expect(each).toMatch(/^2026-11-29T1[23]:\d{2}:00\.000Z /),
          );
          expect(lines[0]).toContain(
            `boot started ${START.toJSON()} [v${VERSION}`,
          );
          expect(lines[lines.length - 1]).toMatch(
            /^2026-11-29T13:00:00\.000Z exit not-owed after /,
          );
        });

        then(
          'the log lines are snapped, with the stamps and the pid masked',
          async () => {
            const log = await fs.readFile(
              asInstinctDaemonPaths({ home: scene.home }).log,
              'utf-8',
            );
            expect(
              log
                .replace(
                  /\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z/g,
                  '[timestamp]',
                )
                .replace(/ pid \d+\]/g, ' pid <pid>]'),
            ).toMatchSnapshot();
          },
        );
      },
    );
  });

  given('[case5] a session handed up to the next version mid-run', () => {
    const VERSION_NEXT = '0.0.2-test';
    const scene = useBeforeAll(async () => {
      const base = await genScene({ isSessionWatched: true, cloneAddr: null });
      const paths = asInstinctDaemonPaths({ home: base.home });

      // a second session, born on the next version: never this daemon's to hand on
      const sessionRun = (
        await getOneInstinctDaemonRecord<InstinctDaemonSession>({
          path: paths.sessionOf({ sessionKey: 'sess-run' }),
        })
      ).record!;
      await setInstinctDaemonRecord({
        path: paths.sessionOf({ sessionKey: 'sess-next' }),
        record: {
          ...sessionRun,
          sessionKey: 'sess-next',
          version: VERSION_NEXT,
        },
      });
      return { ...base, paths, sessionRun };
    });

    when(
      '[t0] the session record names the next version after one tick',
      () => {
        const run = useBeforeAll(async () => {
          const clock = genClock();
          // .note = deliberate mutation: the fake sleep hands the session up once, between ticks
          const handed = { done: false };
          const result = await runInstinctDaemon(
            { home: scene.home, version: VERSION, pid: process.pid },
            {
              now: clock.now,
              ask: askVerdict,
              sleep: async (ms) => {
                await clock.sleep(ms);
                if (handed.done) return;
                handed.done = true;
                await setInstinctDaemonRecord({
                  path: scene.paths.sessionOf({ sessionKey: 'sess-run' }),
                  record: {
                    ...scene.sessionRun,
                    version: VERSION_NEXT,
                    generation: 2,
                  },
                });
              },
            },
          );
          const log = await fs.readFile(scene.paths.log, 'utf-8');
          return { result, log };
        });

        then('it exits not-owed on the tick after the handoff', () => {
          expect(run.result).toEqual({ exit: 'not-owed', ticks: 2 });
        });

        then('it logs one handoff line for the session it served', () => {
          const lines = run.log
            .split('\n')
            .filter((each) => each.includes(' handoff '));
          expect(lines).toHaveLength(1);
          expect(lines[0]).toContain(`handoff sess-run * to v${VERSION_NEXT}`);
        });

        then(
          'it logs no handoff for a session born on the next version',
          () => {
            expect(run.log).not.toContain('handoff sess-next');
          },
        );
      },
    );
  });
});
