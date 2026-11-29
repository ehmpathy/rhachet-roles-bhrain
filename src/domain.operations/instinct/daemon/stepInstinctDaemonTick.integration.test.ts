import { genTempDir, given, then, useBeforeAll, when } from 'test-fns';

import { getAllNamesOfDirOrEmpty } from '@src/infra/fs/getAllNamesOfDirOrEmpty';

import * as fs from 'node:fs/promises';
import * as path from 'node:path';
import { asInstinctTextFromTranscript } from '../asInstinctTextFromTranscript';
import { setInstinctOfToggle } from '../setInstinctOfToggle';
import { asInstinctDaemonBreakerKey } from './asInstinctDaemonBreakerKey';
import { asInstinctDaemonPaths } from './asInstinctDaemonPaths';
import { getOneInstinctDaemonRecord } from './getOneInstinctDaemonRecord';
import type { InstinctDaemonRangeUnlanded } from './InstinctDaemonRangeUnlanded';
import type {
  InstinctDaemonBreaker,
  InstinctDaemonCursor,
  InstinctDaemonOwner,
  InstinctDaemonSession,
} from './InstinctDaemonRecord';
import { setInstinctDaemonRecord } from './setInstinctDaemonRecord';
import {
  type InstinctDaemonAsk,
  stepInstinctDaemonTick,
} from './stepInstinctDaemonTick';

const ROLE_LINK = '.agent/repo=bhrain/role=skeptic';
const ASSETS = path.join(__dirname, '..', '.test', 'assets');
const VERSION = '0.0.1-test';
const NOW = new Date('2026-11-29T12:00:00.000Z');

/**
 * .what = one transcript line of a human prompt, and one of a seat reply
 */
const human = (text: string, at: string): string =>
  JSON.stringify({
    type: 'user',
    timestamp: at,
    message: { role: 'user', content: [{ type: 'text', text }] },
  });
const said = (text: string, at: string): string =>
  JSON.stringify({
    type: 'assistant',
    timestamp: at,
    message: { role: 'assistant', content: [{ type: 'text', text }] },
  });

/**
 * .what = a temp repo whose skeptic instincts are on, a temp home that watches one session of it,
 *         and an owner record for this test's daemon
 * .note = the transcript opens with one turn whose reply is an hour old, so it is due by the
 *         cache reach though no later prompt has closed it
 */
const genScene = async (): Promise<{
  home: string;
  owner: InstinctDaemonOwner;
  transcriptPath: string;
  sessionKey: string;
}> => {
  const repoRoot = genTempDir({ slug: 'instinct-daemon-tick-repo' });
  const home = genTempDir({ slug: 'instinct-daemon-tick-home' });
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
    `${human('is the cache warm?', '2026-11-29T11:00:00.000Z')}\n${said('the cache is warm.', '2026-11-29T11:00:05.000Z')}\n`,
  );

  const paths = asInstinctDaemonPaths({ home });
  const sessionKey = 'sess-tick';
  const session: InstinctDaemonSession = {
    schema: 1,
    sessionKey,
    transcriptPath,
    repoRoot,
    roles: ['skeptic'],
    brainEnv: null,
    cloneAddr: null,
    version: VERSION,
    generation: 1,
  };
  await setInstinctDaemonRecord({
    path: paths.sessionOf({ sessionKey }),
    record: session,
  });
  const owner: InstinctDaemonOwner = {
    schema: 1,
    version: VERSION,
    pid: process.pid,
    heartbeatAt: NOW.toJSON(),
    generation: 1,
  };
  await setInstinctDaemonRecord({
    path: paths.ownerOf({ version: VERSION }),
    record: owner,
  });
  return { home, owner, transcriptPath, sessionKey };
};

/**
 * .what = an ask that records each batch it judged and returns a verdict
 */
const genAskFake = (
  options: {
    isBrainFaulted: boolean;
    askMs: number;
    isBrainAsked?: boolean;
  } = {
    isBrainFaulted: false,
    askMs: 20,
  },
): {
  ask: InstinctDaemonAsk;
  calls: Array<{ slug: string; text: string }>;
  marks: string[];
} => {
  const calls: Array<{ slug: string; text: string }> = [];
  const marks: string[] = [];
  const ask: InstinctDaemonAsk = async (input) => {
    calls.push({
      slug: input.instinct.slug,
      text: input.entries.map((entry) => JSON.stringify(entry)).join('\n'),
    });
    marks.push(`start:${input.instinct.slug}`);
    await pause({ ms: options.askMs });
    marks.push(`end:${input.instinct.slug}`);
    return {
      text: `🫧 ${input.instinct.slug}: one concern`,
      citesOutsideGlob: ['src/elsewhere.ts'],
      isBrainFaulted: options.isBrainFaulted,
      isBrainAsked: options.isBrainAsked ?? true,
    };
  };
  return { ask, calls, marks };
};

/**
 * .what = a short wait, so a fake ask spans real time and an order of asks is observable
 */
const pause = (input: { ms: number }): Promise<void> =>
  new Promise((done) => setTimeout(done, input.ms));

/**
 * .what = one tick of the scene's daemon with a fresh fake ask
 */
const runTick = async (scene: {
  home: string;
  owner: InstinctDaemonOwner;
}): Promise<
  Awaited<ReturnType<typeof stepInstinctDaemonTick>> & {
    calls: Array<{ slug: string; text: string }>;
  }
> => {
  const fake = genAskFake();
  const result = await stepInstinctDaemonTick(
    {
      home: scene.home,
      owner: scene.owner,
      now: NOW,
      firstSeen: {},
      unlanded: {},
    },
    { ask: fake.ask },
  );
  return { ...result, calls: fake.calls };
};

/**
 * .note = `createReadStream` is spied, never mocked: the real read still runs, the spy only notes
 *         where each read began. the spy targets the real module object via `require`, since an
 *         `import * as` namespace is an interop copy a spy cannot see through
 */
const fsModule: typeof import('node:fs') = require('node:fs');

/**
 * .what = one tick with the transcript's reads spied: where each slice read began
 * .why = the watermark's claim is about bytes read, which no event shows; a slice read carries an
 *        `end`, the one-line prompt read does not, so the two are told apart
 */
const runTickWithReads = async (scene: {
  home: string;
  owner: InstinctDaemonOwner;
  transcriptPath: string;
  now: Date;
}): Promise<{
  calls: Array<{ slug: string; text: string }>;
  events: Awaited<ReturnType<typeof stepInstinctDaemonTick>>['events'];
  sliceStarts: number[];
}> => {
  const spy = jest.spyOn(fsModule, 'createReadStream');
  try {
    const fake = genAskFake();
    const result = await stepInstinctDaemonTick(
      {
        home: scene.home,
        owner: scene.owner,
        now: scene.now,
        firstSeen: {},
        unlanded: {},
      },
      { ask: fake.ask },
    );
    const sliceStarts = spy.mock.calls
      .filter(([target]) => target === scene.transcriptPath)
      .flatMap(([, options]) =>
        typeof options === 'object' && options.end !== undefined
          ? [options.start ?? 0]
          : [],
      );
    return { calls: fake.calls, events: result.events, sliceStarts };
  } finally {
    spy.mockRestore();
  }
};

describe('stepInstinctDaemonTick', () => {
  given('[case1] a watched session that grows across ticks', () => {
    const scene = useBeforeAll(genScene);

    when('[t0] the first tick runs over a turn an hour old', () => {
      const run = useBeforeAll(() => runTick(scene));

      then('each enabled instinct asks once, on that turn', () => {
        expect(run.calls.length).toBeGreaterThan(0);
        const slugs = run.calls.map((call) => call.slug);
        expect(new Set(slugs).size).toEqual(slugs.length);
        run.calls.forEach((call) =>
          expect(call.text).toContain('the cache is warm'),
        );
      });

      then(
        'each ask that cited a path outside its glob logs one line that names it',
        () => {
          const cites = run.events.filter(
            (event) => event.event === 'cites-outside',
          );
          expect(cites).toHaveLength(run.calls.length);
          cites.forEach((event) =>
            expect(event.detail).toEqual(
              '1 cited, unread by the judge: src/elsewhere.ts',
            ),
          );
        },
      );

      then('each verdict lands in the outbox, keyed by its range', async () => {
        const files = await fs.readdir(
          asInstinctDaemonPaths({ home: scene.home }).outboxDirOf({
            sessionKey: scene.sessionKey,
          }),
        );
        expect(files).toHaveLength(run.calls.length);
      });

      then('each cursor sits at the end of the transcript', async () => {
        const paths = asInstinctDaemonPaths({ home: scene.home });
        const size = (await fs.stat(scene.transcriptPath)).size;
        const cursors = await Promise.all(
          run.calls.map(
            async (call) =>
              (
                await getOneInstinctDaemonRecord<InstinctDaemonCursor>({
                  path: paths.cursorOf({
                    sessionKey: scene.sessionKey,
                    role: 'skeptic',
                    slug: call.slug,
                  }),
                })
              ).record,
          ),
        );
        cursors.forEach((cursor) => {
          expect(cursor?.offset).toEqual(size);
          expect(cursor?.turnFrom).toEqual(0);
        });
      });
    });

    when('[t1] a second tick runs over the same bytes', () => {
      then('no instinct asks again: the watermark holds', async () => {
        const run = await runTick(scene);
        expect(run.calls).toEqual([]);
      });
    });

    when('[t2] a fresh turn arrives, its reply seconds old', () => {
      then('the turn is held, not asked', async () => {
        await fs.appendFile(
          scene.transcriptPath,
          `${human('and the queue?', '2026-11-29T11:59:30.000Z')}\n${said('the queue is empty.', '2026-11-29T11:59:50.000Z')}\n`,
        );
        const run = await runTick(scene);
        expect(run.calls).toEqual([]);
        expect(
          run.events.filter((event) => event.event === 'held').length,
        ).toBeGreaterThan(0);
      });
    });

    when('[t3] a new human prompt closes that turn', () => {
      then('each instinct asks once, on that turn alone', async () => {
        await fs.appendFile(
          scene.transcriptPath,
          `${human('thanks', '2026-11-29T12:00:00.000Z')}\n`,
        );
        const run = await runTick(scene);
        expect(run.calls.length).toBeGreaterThan(0);
        run.calls.forEach((call) => {
          expect(call.text).toContain('and the queue?');
          expect(call.text).toContain('the queue is empty');
          expect(call.text).not.toContain('the cache is warm');
        });
      });
    });
  });

  given('[case3] a brain env whose every ask faults', () => {
    const scene = useBeforeAll(genScene);

    when('[t0] three ticks fault, then a fourth runs with a sound ask', () => {
      then('the breaker opens, and the fourth tick asks naught', async () => {
        const askFault: InstinctDaemonAsk = async () => {
          throw new Error('credit balance too low');
        };
        // each tick its own clock: faults of one tick count once, so only K ticks open it
        const tickWith = (ask: InstinctDaemonAsk, at: number) =>
          stepInstinctDaemonTick(
            {
              home: scene.home,
              owner: scene.owner,
              now: new Date(NOW.getTime() + at * 15_000),
              firstSeen: {},
              unlanded: {},
            },
            { ask },
          );
        const first = await tickWith(askFault, 0);
        expect(
          first.events.filter((event) => event.event === 'fault').length,
        ).toBeGreaterThan(0);
        await tickWith(askFault, 1);
        await tickWith(askFault, 2);

        const fake = genAskFake();
        const fourth = await tickWith(fake.ask, 3);
        expect(fake.calls).toEqual([]);
        expect(fourth.events.map((event) => event.event)).toEqual([
          'breaker-open',
        ]);
      });
    });
  });

  given('[case3b] a brain call that never answers', () => {
    const scene = useBeforeAll(genScene);

    when('[t0] the tick asks under a short deadline', () => {
      const run = useBeforeAll(async () => {
        const askHung: InstinctDaemonAsk = () => new Promise(() => undefined);
        const startedAt = Date.now();
        const result = await stepInstinctDaemonTick(
          {
            home: scene.home,
            owner: scene.owner,
            now: NOW,
            firstSeen: {},
            unlanded: {},
          },
          { ask: askHung, askDeadlineMs: 50 },
        );
        return { ...result, elapsedMs: Date.now() - startedAt };
      });

      then('the tick returns, bounded by the deadline', () => {
        expect(run.elapsedMs).toBeLessThan(5_000);
      });

      then('each hung ask is a named fault', () => {
        const faults = run.events.filter((event) => event.event === 'fault');
        expect(faults.length).toBeGreaterThan(0);
        faults.forEach((event) =>
          expect(event.detail).toContain('passed its deadline of 50ms'),
        );
      });

      then('no cursor moved past the unjudged turn', async () => {
        const paths = asInstinctDaemonPaths({ home: scene.home });
        const names = await getAllNamesOfDirOrEmpty({
          dir: paths.cursorsDirOf({ sessionKey: scene.sessionKey }),
        });
        expect(names.length).toBeGreaterThan(0);
        const cursors = await Promise.all(
          names.map(
            async (name) =>
              (
                await getOneInstinctDaemonRecord<InstinctDaemonCursor>({
                  path: path.join(
                    paths.cursorsDirOf({ sessionKey: scene.sessionKey }),
                    name,
                  ),
                })
              ).record,
          ),
        );
        // each cursor sits at its fresh start, the turn's prompt, never past the turn
        cursors.forEach((cursor) => expect(cursor?.offset).toEqual(0));
      });
    });
  });

  given('[case4] an open turn that grows past a judged offset', () => {
    const scene = useBeforeAll(genScene);

    when('[t0] the first tick judges the turn so far', () => {
      then('each cursor sits past the judged reply', async () => {
        const run = await runTickWithReads({ ...scene, now: NOW });
        expect(run.calls.length).toBeGreaterThan(0);
      });
    });

    when('[t1] the turn grows by a fresh reply, with no new prompt', () => {
      const run = useBeforeAll(async () => {
        const judgedTo = (await fs.stat(scene.transcriptPath)).size;
        await fs.appendFile(
          scene.transcriptPath,
          `${said('the queue is empty too.', '2026-11-29T11:59:50.000Z')}\n`,
        );
        const result = await runTickWithReads({ ...scene, now: NOW });
        return { ...result, judgedTo };
      });

      then('the slice reads from the judged offset, not the prompt', () => {
        expect(run.sliceStarts).toEqual([run.judgedTo]);
      });

      then('the fresh reply is held, not asked', () => {
        expect(run.calls).toEqual([]);
        expect(
          run.events.filter((event) => event.event === 'held').length,
        ).toBeGreaterThan(0);
      });
    });

    when('[t2] the batch clock passes the cache reach', () => {
      then(
        'each ask carries the prompt as context and only the reply past the cursor',
        async () => {
          const run = await runTickWithReads({
            ...scene,
            now: new Date(NOW.getTime() + 10 * 60_000),
          });
          expect(run.calls.length).toBeGreaterThan(0);
          run.calls.forEach((call) => {
            expect(call.text).toContain('is the cache warm?');
            expect(call.text).toContain('the queue is empty too');
            expect(call.text).not.toContain('the cache is warm.');
          });
        },
      );
    });
  });

  given('[case5] a first watch whose last turn is still open', () => {
    const scene = useBeforeAll(async () => {
      const base = await genScene();
      const history = `${human('is the cache warm?', '2026-11-29T11:00:00.000Z')}\n${said('the cache is warm.', '2026-11-29T11:00:05.000Z')}\n`;
      await fs.writeFile(
        base.transcriptPath,
        `${history}${human('and the queue?', '2026-11-29T11:59:30.000Z')}\n${said('the queue is empty.', '2026-11-29T11:59:50.000Z')}\n`,
      );
      return { ...base, lastPromptAt: Buffer.byteLength(history, 'utf-8') };
    });

    when('[t0] the first tick holds the open turn', () => {
      then(
        'each fresh cursor lands at the last prompt, and the slice reads from there, never the first byte',
        async () => {
          const run = await runTickWithReads({ ...scene, now: NOW });
          expect(run.calls).toEqual([]);
          expect(run.sliceStarts).toEqual([scene.lastPromptAt]);
        },
      );
    });

    when('[t1] the second tick runs', () => {
      then(
        'the slice reads from the last prompt, never the first byte',
        async () => {
          const run = await runTickWithReads({ ...scene, now: NOW });
          expect(run.sliceStarts).toEqual([scene.lastPromptAt]);
        },
      );
    });

    when(
      '[t2] one instinct loses its cursor while the others hold theirs',
      () => {
        then(
          'the slice still reads from the last prompt: an absent cursor never pulls the read to the first byte',
          async () => {
            const dir = asInstinctDaemonPaths({
              home: scene.home,
            }).cursorsDirOf({ sessionKey: scene.sessionKey });
            const names = await getAllNamesOfDirOrEmpty({ dir });
            expect(names.length).toBeGreaterThan(1);
            await fs.rm(path.join(dir, names[0]!));
            const run = await runTickWithReads({ ...scene, now: NOW });
            expect(run.sliceStarts).toEqual([scene.lastPromptAt]);
            const namesAfter = await getAllNamesOfDirOrEmpty({ dir });
            expect([...namesAfter].sort()).toEqual([...names].sort());
          },
        );
      },
    );
  });

  given('[case2] an owner record taken by another daemon', () => {
    const scene = useBeforeAll(genScene);

    when('[t0] the tick runs and returns', () => {
      then('it asks naught, and no cursor or outbox entry lands', async () => {
        const run = await runTick({
          home: scene.home,
          owner: { ...scene.owner, pid: scene.owner.pid + 1 },
        });
        const discarded = run.events.filter(
          (event) => event.event === 'discarded',
        );
        // the fresh cursor's write is refused first, so no ask is spent on a range it cannot land
        expect(run.calls).toEqual([]);
        expect(discarded.length).toBeGreaterThan(0);
        expect(
          await getAllNamesOfDirOrEmpty({
            dir: asInstinctDaemonPaths({ home: scene.home }).cursorsDirOf({
              sessionKey: scene.sessionKey,
            }),
          }),
        ).toEqual([]);
        discarded.forEach((event) =>
          expect(event.detail).toEqual('owner-lost'),
        );
        // only an absent dir reads as empty; any other read fault fails the test
        const outbox = await getAllNamesOfDirOrEmpty({
          dir: asInstinctDaemonPaths({ home: scene.home }).outboxDirOf({
            sessionKey: scene.sessionKey,
          }),
        });
        expect(outbox).toEqual([]);
      });
    });
  });

  given('[case6] a session whose instincts share one judge prefix', () => {
    const scene = useBeforeAll(genScene);

    when('[t0] the tick asks each instinct over a due turn', () => {
      const run = useBeforeAll(async () => {
        // a slow ask, so asks that pour at once overlap past each one's hold on the session
        const fake = genAskFake({ isBrainFaulted: false, askMs: 500 });
        await stepInstinctDaemonTick(
          {
            home: scene.home,
            owner: scene.owner,
            now: NOW,
            firstSeen: {},
            unlanded: {},
          },
          { ask: fake.ask },
        );
        return fake;
      });

      then('the first ask lands before any other begins: it primes', () => {
        expect(run.calls.length).toBeGreaterThan(1);
        const [primer] = run.calls;
        expect(run.marks.slice(0, 2)).toEqual([
          `start:${primer!.slug}`,
          `end:${primer!.slug}`,
        ]);
      });

      then('the rest pour together, after the prime', () => {
        const rest = run.marks.slice(2);
        const starts = rest.filter((mark) => mark.startsWith('start:'));
        expect(starts).toHaveLength(run.calls.length - 1);
        // every later ask starts before any later ask ends: they ran at once
        const firstEnd = rest.findIndex((mark) => mark.startsWith('end:'));
        expect(firstEnd).toEqual(starts.length);
      });
    });
  });

  given(
    '[case6b] a primer whose setup throws before its walk, the cursor write blocked',
    () => {
      const scene = useBeforeAll(async () => {
        const built = await genScene();

        // a first tick lays both cursors; then a new due turn lands
        await runTick(built);
        await fs.appendFile(
          built.transcriptPath,
          `${human('and the token?', '2026-11-29T11:01:00.000Z')}\n${said('the token is fresh.', '2026-11-29T11:01:05.000Z')}\n`,
        );

        // the primer loses its cursor, and the cursor dir turns read-only: the primer's
        // fresh-cursor write, a setup step before its walk, faults; its peer reads its own
        const paths = asInstinctDaemonPaths({ home: built.home });
        await fs.rm(
          paths.cursorOf({
            sessionKey: built.sessionKey,
            role: 'skeptic',
            slug: 'question-assumptions',
          }),
        );
        const cursorsDir = paths.cursorsDirOf({ sessionKey: built.sessionKey });
        await fs.chmod(cursorsDir, 0o555);
        return { ...built, cursorsDir };
      });

      when('[t0] the tick runs', () => {
        const run = useBeforeAll(async () => {
          try {
            return await runTick(scene);
          } finally {
            await fs.chmod(scene.cursorsDir, 0o755);
          }
        });

        then('the primer fault is one event, never a halt', () => {
          expect(
            run.events.filter(
              (each) =>
                each.event === 'fault' && each.slug === 'question-assumptions',
            ),
          ).toHaveLength(1);
        });

        then('the pour behind it still asks', () => {
          expect(run.calls.map((call) => call.slug)).toEqual([
            'question-solutions',
          ]);
        });
      });
    },
  );

  given(
    '[case6e] a primer that owns the record check, whose ask faults once, then heals',
    () => {
      const scene = useBeforeAll(async () => {
        const built = await genScene();

        // a first tick lays both cursors; then a new due turn lands
        await runTick(built);
        await fs.appendFile(
          built.transcriptPath,
          `${human('and the token?', '2026-11-29T11:01:00.000Z')}\n${said('the token is fresh.', '2026-11-29T11:01:05.000Z')}\n`,
        );
        return built;
      });

      when(
        '[t0] a tick whose primer ask throws, then a tick that heals',
        () => {
          const run = useBeforeAll(async () => {
            // .note = deliberate mutation: gathers each ask's slug, owner flag, and range, per tick
            const seen: Array<{
              tick: number;
              slug: string;
              isRecordsOwner: boolean;
              range: string;
            }> = [];
            const askOf =
              (tick: number, isPrimerFaulted: boolean): InstinctDaemonAsk =>
              async (input) => {
                seen.push({
                  tick,
                  slug: input.instinct.slug,
                  isRecordsOwner: input.isRecordsOwner,
                  range: `${input.range.from}-${input.range.to}`,
                });
                if (
                  isPrimerFaulted &&
                  input.instinct.slug === 'question-assumptions'
                )
                  throw new Error('the primer ask is lost');
                return {
                  text: null,
                  citesOutsideGlob: [],
                  isBrainFaulted: false,
                  isBrainAsked: true,
                };
              };
            const first = await stepInstinctDaemonTick(
              {
                home: scene.home,
                owner: scene.owner,
                now: NOW,
                firstSeen: {},
                unlanded: {},
              },
              { ask: askOf(1, true) },
            );
            await stepInstinctDaemonTick(
              {
                home: scene.home,
                owner: scene.owner,
                now: new Date(NOW.getTime() + 3_000),
                firstSeen: {},
                unlanded: {},
              },
              { ask: askOf(2, false) },
            );
            return { seen, first };
          });

          then('the primer fault is one event, and its peer still asks', () => {
            expect(
              run.first.events.filter((each) => each.event === 'fault'),
            ).toHaveLength(1);
            expect(
              run.seen
                .filter((each) => each.tick === 1)
                .map((each) => each.slug),
            ).toContain('question-solutions');
          });

          then(
            'the peer is never handed the check: its owner flag stays off',
            () => {
              expect(
                run.seen.some(
                  (each) =>
                    each.slug === 'question-solutions' && each.isRecordsOwner,
                ),
              ).toEqual(false);
            },
          );

          then(
            'the held cursor retries the owner next tick over the same range, with the check on',
            () => {
              const tries = run.seen.filter(
                (each) => each.slug === 'question-assumptions',
              );
              expect(tries.map((each) => each.tick)).toEqual([1, 2]);
              expect(tries[1]!.range).toEqual(tries[0]!.range);
              expect(tries[1]!.isRecordsOwner).toEqual(true);
            },
          );
        },
      );
    },
  );

  given(
    '[case6c] a clean ask whose verdict never lands, the cursor store read-only',
    () => {
      const scene = useBeforeAll(async () => {
        const built = await genScene();

        // a first tick lays both cursors; then a new due turn lands, and the cursor store
        // turns read-only, so each clean verdict lands in the outbox and its cursor write faults
        await runTick(built);
        await fs.appendFile(
          built.transcriptPath,
          `${human('and the token?', '2026-11-29T11:01:00.000Z')}\n${said('the token is fresh.', '2026-11-29T11:01:05.000Z')}\n`,
        );
        const paths = asInstinctDaemonPaths({ home: built.home });
        const cursorsDir = paths.cursorsDirOf({ sessionKey: built.sessionKey });
        const outboxDir = paths.outboxDirOf({ sessionKey: built.sessionKey });
        await fs.rm(outboxDir, { recursive: true, force: true });
        await fs.chmod(cursorsDir, 0o555);
        return { ...built, cursorsDir, outboxDir };
      });

      when('[t0] five ticks run, the unlanded counts carried', () => {
        const run = useBeforeAll(async () => {
          try {
            // .note = deliberate mutation: the counts carry tick to tick, as the daemon's loop does
            const askedPerTick: number[] = [];
            const queuedPerTick: number[] = [];
            const state: {
              unlanded: Record<string, InstinctDaemonRangeUnlanded>;
            } = {
              unlanded: {},
            };
            const events: Awaited<
              ReturnType<typeof stepInstinctDaemonTick>
            >['events'] = [];
            for (const at of [0, 1, 2, 3, 4]) {
              const fake = genAskFake();
              const result = await stepInstinctDaemonTick(
                {
                  home: scene.home,
                  owner: scene.owner,
                  now: new Date(NOW.getTime() + at * 3_000),
                  firstSeen: {},
                  unlanded: state.unlanded,
                },
                { ask: fake.ask },
              );
              askedPerTick.push(fake.calls.length);
              events.push(...result.events);
              state.unlanded = result.unlanded;

              // a tick after the first must queue naught anew; then each entry is said and gone,
              // as a soft say removes its entry once it lands
              const names = await getAllNamesOfDirOrEmpty({
                dir: scene.outboxDir,
              });
              queuedPerTick.push(names.length);
              for (const name of names)
                await fs.rm(path.join(scene.outboxDir, name));
            }
            return { askedPerTick, queuedPerTick, events };
          } finally {
            await fs.chmod(scene.cursorsDir, 0o755);
          }
        });

        then('each range is asked once; a retry asks no brain', () => {
          expect(run.askedPerTick).toEqual([2, 0, 0, 0, 0]);
        });

        then('each verdict is queued once, so the seat hears it once', () => {
          expect(run.queuedPerTick).toEqual([2, 0, 0, 0, 0]);
        });

        then(
          'the cursor alone is retried, up to the cap of three tries',
          () => {
            // two instincts, three failed tries each: the first ask's write, then two re-lands
            expect(
              run.events.filter((each) => each.event === 'fault'),
            ).toHaveLength(6);
          },
        );

        then('each held range says why, in the log', () => {
          expect(
            run.events.filter(
              (each) =>
                each.event === 'held' &&
                each.detail.includes('its cursor never landed'),
            ),
          ).toHaveLength(4);
        });
      });
    },
  );

  given('[case6d] a cursor store that refuses one write, then heals', () => {
    const scene = useBeforeAll(async () => {
      const built = await genScene();
      await runTick(built);
      await fs.appendFile(
        built.transcriptPath,
        `${human('and the token?', '2026-11-29T11:01:00.000Z')}\n${said('the token is fresh.', '2026-11-29T11:01:05.000Z')}\n`,
      );
      const paths = asInstinctDaemonPaths({ home: built.home });
      const outboxDir = paths.outboxDirOf({ sessionKey: built.sessionKey });
      await fs.rm(outboxDir, { recursive: true, force: true });
      return {
        ...built,
        cursorsDir: paths.cursorsDirOf({ sessionKey: built.sessionKey }),
        outboxDir,
      };
    });

    when(
      '[t0] one tick fails its cursor writes, the next tick runs healed',
      () => {
        const run = useBeforeAll(async () => {
          // the first tick asks, queues, and fails each cursor write
          await fs.chmod(scene.cursorsDir, 0o555);
          const first = await (async () => {
            try {
              const fake = genAskFake();
              const result = await stepInstinctDaemonTick(
                {
                  home: scene.home,
                  owner: scene.owner,
                  now: NOW,
                  firstSeen: {},
                  unlanded: {},
                },
                { ask: fake.ask },
              );
              return { asks: fake.calls.length, result };
            } finally {
              await fs.chmod(scene.cursorsDir, 0o755);
            }
          })();

          // each queued verdict is said and gone before the retry
          const namesQueued = await getAllNamesOfDirOrEmpty({
            dir: scene.outboxDir,
          });
          for (const name of namesQueued)
            await fs.rm(path.join(scene.outboxDir, name));

          // the healed tick re-lands each cursor, with no ask and no new entry
          const fake = genAskFake();
          const second = await stepInstinctDaemonTick(
            {
              home: scene.home,
              owner: scene.owner,
              now: new Date(NOW.getTime() + 3_000),
              firstSeen: {},
              unlanded: first.result.unlanded,
            },
            { ask: fake.ask },
          );
          const namesAfter = await getAllNamesOfDirOrEmpty({
            dir: scene.outboxDir,
          });
          return {
            firstAsks: first.asks,
            queued: namesQueued.length,
            secondAsks: fake.calls.length,
            second,
            queuedAfter: namesAfter.length,
          };
        });

        then('the first tick asks and queues each instinct once', () => {
          expect(run.firstAsks).toEqual(2);
          expect(run.queued).toEqual(2);
        });

        then('the healed tick asks no brain and queues naught', () => {
          expect(run.secondAsks).toEqual(0);
          expect(run.queuedAfter).toEqual(0);
        });

        then('each cursor re-lands, and says so in the log', () => {
          expect(
            run.second.events
              .filter((each) => each.event === 'relanded')
              .map((each) => each.detail),
          ).toEqual([
            expect.stringMatching(
              /verdict already out; cursor landed, no ask$/,
            ),
            expect.stringMatching(
              /verdict already out; cursor landed, no ask$/,
            ),
          ]);
          expect(run.second.unlanded).toEqual({});
        });
      },
    );
  });

  given('[case7] a brain that faults, yet the record check holds facts', () => {
    const scene = useBeforeAll(genScene);

    when('[t0] the ask returns the facts alone, three ticks in a row', () => {
      then(
        'the breaker counts each tick as a fault, opens, and tells the seat once',
        async () => {
          const tickFaulted = async (input: { at: number }) => {
            // a fresh transcript turn each tick, so each tick has a due turn to ask
            const fake = genAskFake({ isBrainFaulted: true, askMs: 20 });
            const result = await stepInstinctDaemonTick(
              {
                home: scene.home,
                owner: scene.owner,
                now: new Date(NOW.getTime() + input.at * 15_000),
                firstSeen: {},
                unlanded: {},
              },
              { ask: fake.ask },
            );
            await fs.appendFile(
              scene.transcriptPath,
              `${human('next?', '2026-11-29T11:00:10.000Z')}\n${said('next.', '2026-11-29T11:00:20.000Z')}\n`,
            );
            return result;
          };
          const first = await tickFaulted({ at: 0 });
          expect(
            first.events.some(
              (event) =>
                event.event === 'asked' &&
                event.detail.includes('brain faulted; record facts alone'),
            ),
          ).toEqual(true);
          await tickFaulted({ at: 1 });
          await tickFaulted({ at: 2 });

          // the open breaker asks naught, and queues one notice for the seat
          const fake = genAskFake();
          const fourth = await stepInstinctDaemonTick(
            {
              home: scene.home,
              owner: scene.owner,
              now: NOW,
              firstSeen: {},
              unlanded: {},
            },
            { ask: fake.ask },
          );
          expect(fake.calls).toEqual([]);
          expect(fourth.events.map((event) => event.event)).toEqual([
            'breaker-open',
          ]);
          expect(fourth.events[0]?.detail).toContain('seat told');
          const outboxDir = asInstinctDaemonPaths({
            home: scene.home,
          }).outboxDirOf({ sessionKey: scene.sessionKey });
          const notices = (
            await getAllNamesOfDirOrEmpty({ dir: outboxDir })
          ).filter((name) => name.startsWith('daemon.breaker-open.'));
          expect(notices).toHaveLength(1);
          const notice = JSON.parse(
            await fs.readFile(`${outboxDir}/${notices[0]}`, 'utf8'),
          );
          // the whole copy is pinned: the seat is told to fetch its human, never to reset itself
          expect(notice.text).toMatch(
            /^🫧 instincts paused: brain env \S+ failed 3 asks in a row, so no instinct is asked until a human closes it\. tell your human; once the login works, they run at their own terminal: rhx instinct\._\.daemon set --as alive$/,
          );

          // a fifth tick tells the seat naught new
          const fifth = await stepInstinctDaemonTick(
            {
              home: scene.home,
              owner: scene.owner,
              now: NOW,
              firstSeen: {},
              unlanded: {},
            },
            { ask: fake.ask },
          );
          expect(fifth.events[0]?.detail).not.toContain('seat told');
        },
      );
    });
  });

  given('[case7b] a brain that faults on every ask of one tick', () => {
    const scene = useBeforeAll(genScene);

    when('[t0] each instinct of the tick faults at once', () => {
      then(
        'the burst counts as one fault, so the breaker stays shut',
        async () => {
          const fake = genAskFake({ isBrainFaulted: true, askMs: 20 });
          await stepInstinctDaemonTick(
            {
              home: scene.home,
              owner: scene.owner,
              now: NOW,
              firstSeen: {},
              unlanded: {},
            },
            { ask: fake.ask },
          );
          expect(fake.calls.length).toBeGreaterThan(1);
          const { record } =
            await getOneInstinctDaemonRecord<InstinctDaemonBreaker>({
              path: asInstinctDaemonPaths({ home: scene.home }).breakerOf({
                envKey: asInstinctDaemonBreakerKey({ brainEnv: null }),
              }),
            });
          expect(record?.faults).toEqual(1);
          expect(record?.open).toEqual(false);
        },
      );
    });
  });

  given('[case7c] a tick whose asks reach no brain', () => {
    const scene = useBeforeAll(genScene);

    when('[t0] each ask is a prefilter skip, after two faulted ticks', () => {
      then('the skips count as naught: the fault count stands', async () => {
        const breakerPath = asInstinctDaemonPaths({
          home: scene.home,
        }).breakerOf({
          envKey: asInstinctDaemonBreakerKey({ brainEnv: null }),
        });
        await setInstinctDaemonRecord({
          path: breakerPath,
          record: {
            schema: 1,
            faults: 2,
            open: false,
            faultedAt: '2026-11-29T10:00:00.000Z',
            noticed: [],
          },
        });
        const fake = genAskFake({
          isBrainFaulted: false,
          askMs: 20,
          isBrainAsked: false,
        });
        await stepInstinctDaemonTick(
          {
            home: scene.home,
            owner: scene.owner,
            now: NOW,
            firstSeen: {},
            unlanded: {},
          },
          { ask: fake.ask },
        );
        expect(fake.calls.length).toBeGreaterThan(0);
        const { record } =
          await getOneInstinctDaemonRecord<InstinctDaemonBreaker>({
            path: breakerPath,
          });
        expect(record?.faults).toEqual(2);
      });
    });
  });

  given('[case8] a transcript rewritten under the cursors', () => {
    const scene = useBeforeAll(genScene);

    when('[t0] the first tick judges the turn an hour old', () => {
      then(
        'each instinct asks, so each holds a cursor past byte 0',
        async () => {
          const run = await runTick(scene);
          expect(run.calls.length).toBeGreaterThan(0);
        },
      );
    });

    when('[t1] a compaction rewrites the transcript shorter', () => {
      const run = useBeforeAll(async () => {
        await fs.writeFile(
          scene.transcriptPath,
          `${human('hi', '2026-11-29T11:30:00.000Z')}\n`,
        );
        return runTick(scene);
      });

      then('each instinct logs one rewrite and starts fresh', () => {
        const rewritten = run.events.filter(
          (event) => event.event === 'rewritten',
        );
        expect(rewritten.length).toBeGreaterThan(0);
        expect(new Set(rewritten.map((event) => event.slug)).size).toEqual(
          rewritten.length,
        );
      });

      then('each cursor lands fresh at the new last prompt', async () => {
        const paths = asInstinctDaemonPaths({ home: scene.home });
        const names = await getAllNamesOfDirOrEmpty({
          dir: paths.cursorsDirOf({ sessionKey: scene.sessionKey }),
        });
        expect(names.length).toBeGreaterThan(0);
        const cursors = await Promise.all(
          names.map(
            async (name) =>
              (
                await getOneInstinctDaemonRecord<InstinctDaemonCursor>({
                  path: path.join(
                    paths.cursorsDirOf({ sessionKey: scene.sessionKey }),
                    name,
                  ),
                })
              ).record,
          ),
        );
        cursors.forEach((cursor) => {
          expect(cursor?.offset).toEqual(0);
          expect(cursor?.turnFrom).toEqual(0);
        });
      });
    });

    when('[t2] the tick after runs over the same short transcript', () => {
      then('the rewrite is not logged again', async () => {
        const run = await runTick(scene);
        expect(
          run.events.filter((event) => event.event === 'rewritten'),
        ).toEqual([]);
      });
    });
  });

  given('[case9] a second owed session whose transcript was removed', () => {
    const scene = useBeforeAll(async () => {
      const base = await genScene();
      const paths = asInstinctDaemonPaths({ home: base.home });
      const session: InstinctDaemonSession = {
        schema: 1,
        sessionKey: 'sess-gone',
        transcriptPath: path.join(
          path.dirname(base.transcriptPath),
          'gone.jsonl',
        ),
        repoRoot: path.dirname(base.transcriptPath),
        roles: ['skeptic'],
        brainEnv: null,
        cloneAddr: null,
        version: VERSION,
        generation: 1,
      };
      await setInstinctDaemonRecord({
        path: paths.sessionOf({ sessionKey: session.sessionKey }),
        record: session,
      });
      return base;
    });

    when('[t0] the tick runs over both sessions', () => {
      const run = useBeforeAll(async () => runTick(scene));

      then('the removed session logs one fault, named', () => {
        const faults = run.events.filter(
          (event) => event.sessionKey === 'sess-gone',
        );
        expect(faults).toHaveLength(1);
        expect(faults[0]?.event).toEqual('fault');
        expect(faults[0]?.detail).toContain('ENOENT');
      });

      then('the other session is still asked', () => {
        expect(
          run.events.some(
            (event) =>
              event.sessionKey === scene.sessionKey && event.event === 'asked',
          ),
        ).toBe(true);
        expect(run.sessions).toEqual(2);
      });
    });
  });

  given('[case10] two seats, one whose judge is slow', () => {
    const scene = useBeforeAll(async () => {
      const base = await genScene();
      const paths = asInstinctDaemonPaths({ home: base.home });
      const slowPath = path.join(
        path.dirname(base.transcriptPath),
        'slow.jsonl',
      );
      await fs.copyFile(base.transcriptPath, slowPath);
      const slow: InstinctDaemonSession = {
        schema: 1,
        sessionKey: 'sess-slow',
        transcriptPath: slowPath,
        repoRoot: path.dirname(base.transcriptPath),
        roles: ['skeptic'],
        brainEnv: null,
        cloneAddr: null,
        version: VERSION,
        generation: 1,
      };
      await setInstinctDaemonRecord({
        path: paths.sessionOf({ sessionKey: slow.sessionKey }),
        record: slow,
      });
      return base;
    });

    when('[t0] the tick runs, each seat handed on as its walk ends', () => {
      const run = useBeforeAll(async () => {
        // .note = deliberate mutation: the order in which the slow ask and each hand-on land
        const marks: string[] = [];
        const ask: InstinctDaemonAsk = async (input) => {
          if (input.session.sessionKey === 'sess-slow')
            await pause({ ms: 800 });
          if (input.session.sessionKey === 'sess-slow')
            marks.push(`slow-ask-end:${input.instinct.slug}`);
          return {
            text: `🫧 ${input.instinct.slug}: one concern`,
            citesOutsideGlob: [],
            isBrainFaulted: false,
            isBrainAsked: true,
          };
        };
        await stepInstinctDaemonTick(
          {
            home: scene.home,
            owner: scene.owner,
            now: NOW,
            firstSeen: {},
            unlanded: {},
          },
          {
            ask,
            onSessionJudged: async ({ session }) => {
              marks.push(`handed:${session.sessionKey}`);
            },
          },
        );
        return { marks };
      });

      then(
        "the fast seat is handed on before the slow seat's judge ends",
        () => {
          const handedFast = run.marks.indexOf(`handed:${scene.sessionKey}`);
          const firstSlowEnd = run.marks.findIndex((mark) =>
            mark.startsWith('slow-ask-end:'),
          );
          expect(handedFast).toBeGreaterThanOrEqual(0);
          expect(firstSlowEnd).toBeGreaterThan(handedFast);
        },
      );

      then('the slow seat is handed on too, once its walk ends', () => {
        expect(run.marks.at(-1)).toEqual('handed:sess-slow');
      });
    });
  });

  given('[case11] a nudge said into the seat mid-turn', () => {
    const scene = useBeforeAll(async () => {
      const base = await genScene();
      await fs.writeFile(
        base.transcriptPath,
        [
          human('is the cache warm?', '2026-11-29T11:00:00.000Z'),
          said('the cache is warm.', '2026-11-29T11:00:05.000Z'),
          human(
            '🫧 skeptic: what read shows the cache is warm?',
            '2026-11-29T11:00:10.000Z',
          ),
          said(
            'read: the hit rate log at 11:00 shows 91% cached.',
            '2026-11-29T11:00:20.000Z',
          ),
        ].join('\n') + '\n',
      );
      return base;
    });

    when('[t0] a tick runs over the turn, its answer an hour old', () => {
      const run = useBeforeAll(async () => {
        const entriesOf: Array<{
          slug: string;
          entries: Record<string, unknown>[];
        }> = [];
        const ask: InstinctDaemonAsk = async (input) => {
          entriesOf.push({ slug: input.instinct.slug, entries: input.entries });
          return {
            text: null,
            citesOutsideGlob: [],
            isBrainFaulted: false,
            isBrainAsked: true,
          };
        };
        await stepInstinctDaemonTick(
          {
            home: scene.home,
            owner: scene.owner,
            now: NOW,
            firstSeen: {},
            unlanded: {},
          },
          { ask },
        );
        return { entriesOf };
      });

      then('each instinct asks once: the nudge opens no second turn', () => {
        expect(run.entriesOf.length).toBeGreaterThan(0);
        const slugs = run.entriesOf.map((call) => call.slug);
        expect(new Set(slugs).size).toEqual(slugs.length);
      });

      then('the reply judged holds the answer, and not the nudge', () => {
        run.entriesOf.forEach((call) => {
          const reply = asInstinctTextFromTranscript({
            entries: call.entries,
            filter: 'reply',
          });
          expect(reply).toContain('the hit rate log at 11:00');
          expect(reply).toContain('the cache is warm.');
          expect(reply).not.toContain('🫧');
        });
      });

      then('the exchange opens on the human prompt, never the nudge', () => {
        run.entriesOf.forEach((call) => {
          const exchange = asInstinctTextFromTranscript({
            entries: call.entries,
            filter: 'exchange',
          });
          expect(exchange).toContain('is the cache warm?');
          expect(exchange).not.toContain('🫧');
        });
      });
    });

    when('[t1] a second tick runs over the same bytes', () => {
      then('no instinct asks again: the answer is judged once', async () => {
        const run = await runTick(scene);
        expect(run.calls).toEqual([]);
      });
    });
  });

  given('[case12] an open turn under the default flush bounds', () => {
    /**
     * .what = one tick at a given clock, with the default flush (no `flush` in context)
     */
    const runTickAt = async (input: {
      scene: { home: string; owner: InstinctDaemonOwner };
      now: Date;
    }) => {
      const fake = genAskFake();
      const result = await stepInstinctDaemonTick(
        {
          home: input.scene.home,
          owner: input.scene.owner,
          now: input.now,
          firstSeen: {},
          unlanded: {},
        },
        { ask: fake.ask },
      );
      return { ...result, calls: fake.calls };
    };

    // a short reply, its oldest line 2 min old at NOW; the two ticks below share it
    const sceneShort = useBeforeAll(async () => {
      const base = await genScene();
      await fs.writeFile(
        base.transcriptPath,
        `${human('is the queue empty?', '2026-11-29T11:58:00.000Z')}\n${said('the queue is empty.', '2026-11-29T11:58:00.000Z')}\n`,
      );
      return base;
    });

    when('[t0] a tick runs while the oldest line is 2 min old', () => {
      then('no ask is billed: the turn is held', async () => {
        const run = await runTickAt({ scene: sceneShort, now: NOW });
        expect(run.calls).toEqual([]);
        expect(
          run.events.filter((event) => event.event === 'held').length,
        ).toBeGreaterThan(0);
      });
    });

    when('[t1] a tick runs once the oldest line reaches 3 min', () => {
      then('each instinct asks once over it', async () => {
        const run = await runTickAt({
          scene: sceneShort,
          now: new Date(NOW.getTime() + 60_000),
        });
        expect(run.calls.length).toBeGreaterThan(0);
        const slugs = run.calls.map((call) => call.slug);
        expect(new Set(slugs).size).toEqual(slugs.length);
        run.calls.forEach((call) =>
          expect(call.text).toContain('the queue is empty'),
        );
      });
    });

    when('[t2] a reply past the 30k token cap, its oldest line 30s old', () => {
      const scene = useBeforeAll(async () => {
        const base = await genScene();
        await fs.writeFile(
          base.transcriptPath,
          `${human('dump the log', '2026-11-29T11:59:30.000Z')}\n${said('x'.repeat(30_000 * 4 + 1), '2026-11-29T11:59:30.000Z')}\n`,
        );
        return base;
      });

      then('it flushes at the cap, before the reach', async () => {
        const run = await runTickAt({ scene, now: NOW });
        expect(run.calls.length).toBeGreaterThan(0);
        expect(run.events.filter((event) => event.event === 'held')).toEqual(
          [],
        );
      });
    });
  });

  given(
    '[case13] a session handed up to the next version between stops',
    () => {
      const VERSION_NEXT = '0.0.2-test';
      const scene = useBeforeAll(async () => {
        const base = await genScene();
        const paths = asInstinctDaemonPaths({ home: base.home });

        // the old daemon judges the first turn; its verdicts wait in the outbox
        const first = await runTick(base);
        const outboxPrior = await getAllNamesOfDirOrEmpty({
          dir: paths.outboxDirOf({ sessionKey: base.sessionKey }),
        });

        // a new turn arrives, and the seat's next hook press hands the session up
        await fs.appendFile(
          base.transcriptPath,
          `${human('and the queue?', '2026-11-29T11:01:00.000Z')}\n${said('the queue is empty.', '2026-11-29T11:01:05.000Z')}\n${human('thanks', '2026-11-29T11:02:00.000Z')}\n`,
        );
        const sessionPrior = (
          await getOneInstinctDaemonRecord<InstinctDaemonSession>({
            path: paths.sessionOf({ sessionKey: base.sessionKey }),
          })
        ).record!;
        await setInstinctDaemonRecord({
          path: paths.sessionOf({ sessionKey: base.sessionKey }),
          record: { ...sessionPrior, version: VERSION_NEXT, generation: 2 },
        });
        const ownerNext: InstinctDaemonOwner = {
          ...base.owner,
          version: VERSION_NEXT,
        };
        await setInstinctDaemonRecord({
          path: paths.ownerOf({ version: VERSION_NEXT }),
          record: ownerNext,
        });
        return { ...base, paths, ownerNext, outboxPrior, first };
      });

      when('[t0] the old version ticks after the handoff', () => {
        then('it serves the session no more: no ask', async () => {
          const run = await runTick(scene);
          expect(run.sessions).toEqual(0);
          expect(run.calls).toEqual([]);
        });
      });

      when('[t1] the next version ticks', () => {
        const run = useBeforeAll(() =>
          runTick({ home: scene.home, owner: scene.ownerNext }),
        );

        then('it re-forms the batch from the bytes past the cursor', () => {
          expect(run.calls.length).toEqual(scene.first.calls.length);
          run.calls.forEach((call) => {
            expect(call.text).toContain('the queue is empty');
            expect(call.text).not.toContain('the cache is warm');
          });
        });

        then(
          'the extant outbox entries stay, beside the new ones',
          async () => {
            const outbox = await getAllNamesOfDirOrEmpty({
              dir: scene.paths.outboxDirOf({ sessionKey: scene.sessionKey }),
            });
            expect(scene.outboxPrior.length).toBeGreaterThan(0);
            expect(outbox).toEqual(expect.arrayContaining(scene.outboxPrior));
            expect(outbox.length).toEqual(
              scene.outboxPrior.length + run.calls.length,
            );
          },
        );
      });
    },
  );
});
