import { genTempDir, given, then, useBeforeAll, when } from 'test-fns';

import * as fs from 'node:fs/promises';
import { asInstinctDaemonOutboxPath } from './asInstinctDaemonOutboxPath';
import { getOneInstinctDaemonRecord } from './getOneInstinctDaemonRecord';
import type {
  InstinctDaemonOutboxEntry,
  InstinctDaemonSession,
} from './InstinctDaemonRecord';
import { setInstinctDaemonOutboxDelivered } from './setInstinctDaemonOutboxDelivered';
import {
  type InstinctDaemonSay,
  setInstinctDaemonOutboxSaid,
} from './setInstinctDaemonOutboxSaid';
import { setInstinctDaemonRecord } from './setInstinctDaemonRecord';

/**
 * .what = a watched session, at a clone address or none
 */
const genSession = (cloneAddr: string | null): InstinctDaemonSession => ({
  schema: 1,
  sessionKey: 'sess-say',
  transcriptPath: '/tmp/none.jsonl',
  repoRoot: '/tmp/none',
  roles: ['skeptic'],
  brainEnv: null,
  cloneAddr,
  version: '0.0.1-test',
  generation: 1,
});

/**
 * .what = one unsaid outbox verdict of a slug and a nudge
 */
const genEntry = (input: {
  slug: string;
  nudge: 'soft' | 'hard';
}): InstinctDaemonOutboxEntry => ({
  schema: 1,
  role: 'skeptic',
  slug: input.slug,
  nudge: input.nudge,
  range: { from: 0, to: 10 },
  text: `🫧 ${input.slug}`,
  tries: 0,
  reason: null,
  said: false,
});

/**
 * .what = a temp home whose session outbox holds one soft and one hard verdict
 */
const genScene = async (): Promise<{
  home: string;
  softPath: string;
  hardPath: string;
}> => {
  const home = genTempDir({ slug: 'instinct-daemon-say' });
  const at = (slug: string): string =>
    asInstinctDaemonOutboxPath({
      home,
      sessionKey: 'sess-say',
      role: 'skeptic',
      slug,
      range: { from: 0, to: 10 },
    });
  await setInstinctDaemonRecord({
    path: at('soft-one'),
    record: genEntry({ slug: 'soft-one', nudge: 'soft' }),
  });
  await setInstinctDaemonRecord({
    path: at('hard-one'),
    record: genEntry({ slug: 'hard-one', nudge: 'hard' }),
  });
  return { home, softPath: at('soft-one'), hardPath: at('hard-one') };
};

/**
 * .what = a say that records each text it was handed and returns one fixed outcome
 */
const genSayFake = (
  outcome: { reached: true } | { reached: false; reason: string },
): { say: InstinctDaemonSay; texts: string[]; cwds: string[] } => {
  const texts: string[] = [];
  const cwds: string[] = [];
  return {
    texts,
    cwds,
    say: async (input) => {
      texts.push(input.what);
      cwds.push(input.cwd);
      return outcome;
    },
  };
};

/**
 * .what = say the outbox `times` times in a row
 */
const sayTimes = async (input: {
  home: string;
  session: InstinctDaemonSession;
  say: InstinctDaemonSay;
  times: number;
}): Promise<void> => {
  if (input.times === 0) return;
  await setInstinctDaemonOutboxSaid(
    { home: input.home, session: input.session },
    { say: input.say },
  );
  return sayTimes({ ...input, times: input.times - 1 });
};

describe('setInstinctDaemonOutboxSaid', () => {
  given('[case1] a clone that hears each say', () => {
    const scene = useBeforeAll(genScene);

    when('[t0] the outbox is said', () => {
      const run = useBeforeAll(async () => {
        const fake = genSayFake({ reached: true });
        const result = await setInstinctDaemonOutboxSaid(
          { home: scene.home, session: genSession('@:clone') },
          { say: fake.say },
        );
        return { ...result, texts: fake.texts, cwds: fake.cwds };
      });

      then(
        "each say runs from the session's own repo, never the daemon's cwd",
        () => {
          expect(run.cwds).toEqual(['/tmp/none', '/tmp/none']);
        },
      );

      then('both verdicts are said', () => {
        expect([...run.texts].sort()).toEqual(['🫧 hard-one', '🫧 soft-one']);
        expect(run.events.map((event) => event.event)).toEqual([
          'said',
          'said',
        ]);
      });

      then('the soft entry is cleared', async () => {
        await expect(fs.stat(scene.softPath)).rejects.toThrow();
      });

      then('the hard entry stays, marked said, for the held stop', async () => {
        const { record } =
          await getOneInstinctDaemonRecord<InstinctDaemonOutboxEntry>({
            path: scene.hardPath,
          });
        expect(record?.said).toEqual(true);
      });
    });

    when('[t1] the outbox is said again', () => {
      then('no verdict is said twice', async () => {
        const fake = genSayFake({ reached: true });
        await setInstinctDaemonOutboxSaid(
          { home: scene.home, session: genSession('@:clone') },
          { say: fake.say },
        );
        expect(fake.texts).toEqual([]);
      });
    });
  });

  given('[case2] a clone that is not live', () => {
    const scene = useBeforeAll(genScene);

    when('[t0] the outbox is said five times, then a sixth', () => {
      then('each try counts, then the cap stops the tries', async () => {
        const fake = genSayFake({ reached: false, reason: 'no live clone' });
        await sayTimes({
          home: scene.home,
          session: genSession('@:gone'),
          say: fake.say,
          times: 5,
        });
        const { record } =
          await getOneInstinctDaemonRecord<InstinctDaemonOutboxEntry>({
            path: scene.softPath,
          });
        expect(record?.tries).toEqual(5);
        expect(record?.reason).toEqual('no live clone');

        const sixth = await setInstinctDaemonOutboxSaid(
          { home: scene.home, session: genSession('@:gone') },
          { say: fake.say },
        );
        expect(fake.texts).toHaveLength(10);
        expect(sixth.events.map((event) => event.event)).toEqual([
          'capped',
          'capped',
        ]);
      });
    });
  });

  given('[case3] a seat with no clone address', () => {
    const scene = useBeforeAll(genScene);

    when('[t0] the outbox is said', () => {
      then('naught is said; the outbox waits for the stop', async () => {
        const fake = genSayFake({ reached: true });
        const result = await setInstinctDaemonOutboxSaid(
          { home: scene.home, session: genSession(null) },
          { say: fake.say },
        );
        expect(fake.texts).toEqual([]);
        // the one event names the session, the whole outbox, and why it waits
        expect(result.events).toEqual([
          {
            sessionKey: 'sess-say',
            file: '*',
            event: 'no-clone',
            detail: '2 verdicts wait for the stop',
          },
        ]);
        // the entry stays as written: unsaid, no try spent, no reason stamped
        const { record } =
          await getOneInstinctDaemonRecord<InstinctDaemonOutboxEntry>({
            path: scene.softPath,
          });
        expect(record?.said).toEqual(false);
        expect(record?.tries).toEqual(0);
      });
    });
  });

  given('[case4] a stop that presses while a say is in flight', () => {
    const scene = useBeforeAll(genScene);

    when('[t0] the stop takes the outbox mid-say', () => {
      const run = useBeforeAll(async () => {
        const said: string[] = [];
        const taken: { texts: string[]; ms: number } = { texts: [], ms: -1 };
        // the say runs the stop's take while it is in flight, as a seat that stops mid-say would
        const say: InstinctDaemonSay = async (input) => {
          said.push(input.what);
          const startedAt = Date.now();
          const delivered = await setInstinctDaemonOutboxDelivered({
            home: scene.home,
            sessionKey: 'sess-say',
          });
          taken.texts = delivered.texts;
          taken.ms = Date.now() - startedAt;
          return { reached: true };
        };
        const result = await setInstinctDaemonOutboxSaid(
          { home: scene.home, session: genSession('@:clone') },
          { say },
        );
        return { ...result, said, taken };
      });

      then(
        'the stop takes both verdicts at once, never waits out the say',
        () => {
          expect([...run.taken.texts].sort()).toEqual([
            '🫧 hard-one',
            '🫧 soft-one',
          ]);
          expect(run.taken.ms).toBeLessThan(5_000);
        },
      );

      then(
        'the say lands on naught: neither entry is written back',
        async () => {
          await expect(fs.stat(scene.softPath)).rejects.toThrow();
          await expect(fs.stat(scene.hardPath)).rejects.toThrow();
        },
      );

      then('the entry the stop took is not said again', () => {
        expect(run.said).toHaveLength(1);
      });
    });
  });

  given('[case6] a flush whose says land in part', () => {
    const scene = useBeforeAll(genScene);

    when('[t0] the soft verdict is heard and the hard one is not', () => {
      const run = useBeforeAll(async () =>
        setInstinctDaemonOutboxSaid(
          { home: scene.home, session: genSession('@:clone') },
          {
            say: async (input) =>
              input.what === '🫧 soft-one'
                ? { reached: true }
                : { reached: false, reason: 'clone busy' },
          },
        ),
      );

      then('each entry reports its own outcome', () => {
        expect(run.events.map((event) => event.event).sort()).toEqual([
          'said',
          'unreached',
        ]);
      });

      then('the heard soft entry is cleared', async () => {
        await expect(fs.stat(scene.softPath)).rejects.toThrow();
      });

      then('the unheard hard entry keeps its try and reason', async () => {
        const { record } =
          await getOneInstinctDaemonRecord<InstinctDaemonOutboxEntry>({
            path: scene.hardPath,
          });
        expect(record?.said).toEqual(false);
        expect(record?.tries).toEqual(1);
        expect(record?.reason).toEqual('clone busy');
      });
    });
  });

  given('[case5] a say that throws a genuine fault', () => {
    const scene = useBeforeAll(genScene);

    when('[t0] the outbox is said', () => {
      const run = useBeforeAll(async () =>
        setInstinctDaemonOutboxSaid(
          { home: scene.home, session: genSession('@:clone') },
          {
            say: async () => {
              throw new Error('spawn rhx ENOENT');
            },
          },
        ),
      );

      then(
        'each is logged as a fault that names it, never as unreached',
        () => {
          expect(run.events.map((event) => event.event)).toEqual([
            'fault',
            'fault',
          ]);
          run.events.forEach((event) =>
            expect(event.detail).toEqual('say faulted: spawn rhx ENOENT'),
          );
        },
      );

      then(
        'each still counts a try, so the cap bounds a broken say',
        async () => {
          const { record } =
            await getOneInstinctDaemonRecord<InstinctDaemonOutboxEntry>({
              path: scene.softPath,
            });
          expect(record?.tries).toEqual(1);
          expect(record?.reason).toEqual('say faulted: spawn rhx ENOENT');
        },
      );
    });
  });
});
