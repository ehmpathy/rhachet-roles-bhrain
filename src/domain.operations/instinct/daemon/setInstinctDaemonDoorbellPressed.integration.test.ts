import { genTempDir, given, then, useBeforeAll, when } from 'test-fns';

import * as fs from 'node:fs/promises';
import * as path from 'node:path';
import { asInstinctDaemonOutboxPath } from './asInstinctDaemonOutboxPath';
import { asInstinctDaemonPaths } from './asInstinctDaemonPaths';
import { getOneInstinctDaemonRecord } from './getOneInstinctDaemonRecord';
import type {
  InstinctDaemonOutboxEntry,
  InstinctDaemonSession,
} from './InstinctDaemonRecord';
import { setInstinctDaemonDoorbellPressed } from './setInstinctDaemonDoorbellPressed';
import { setInstinctDaemonRecord } from './setInstinctDaemonRecord';

const VERSION = '0.0.1-test';
const SESSION_KEY = 'sess-bell';

const genPress = (input: {
  repoRoot: string;
}): Omit<InstinctDaemonSession, 'schema' | 'generation'> => ({
  sessionKey: SESSION_KEY,
  transcriptPath: path.join(input.repoRoot, 'session.jsonl'),
  repoRoot: input.repoRoot,
  roles: ['skeptic'],
  brainEnv: null,
  cloneAddr: null,
  version: VERSION,
});

const genEntry = (input: {
  slug: string;
  nudge: 'soft' | 'hard';
  said: boolean;
}): InstinctDaemonOutboxEntry => ({
  schema: 1,
  role: 'skeptic',
  slug: input.slug,
  range: { from: 0, to: 10 },
  text: `🫧 ${input.slug}`,
  nudge: input.nudge,
  tries: 0,
  reason: null,
  said: input.said,
});

/**
 * .what = a temp home whose outbox holds a soft unsaid, a soft said, and a hard said verdict
 */
const genScene = async (): Promise<{ home: string; repoRoot: string }> => {
  const home = genTempDir({ slug: 'instinct-daemon-bell' });
  const repoRoot = genTempDir({ slug: 'instinct-daemon-bell-repo' });
  const entries = [
    genEntry({ slug: 'soft-unsaid', nudge: 'soft', said: false }),
    genEntry({ slug: 'soft-said', nudge: 'soft', said: true }),
    genEntry({ slug: 'hard-said', nudge: 'hard', said: true }),
  ];
  await Promise.all(
    entries.map((entry) =>
      setInstinctDaemonRecord({
        path: asInstinctDaemonOutboxPath({
          home,
          sessionKey: SESSION_KEY,
          role: entry.role,
          slug: entry.slug,
          range: entry.range,
        }),
        record: entry,
      }),
    ),
  );
  return { home, repoRoot };
};

/**
 * .what = a stand-in daemon cli path; the injected launch never runs it
 */
const DAEMON_ENTRY = '/tmp/none/instinct._.daemon.js';

describe('setInstinctDaemonDoorbellPressed', () => {
  given('[case1] a session whose outbox holds three verdicts', () => {
    const scene = useBeforeAll(genScene);

    when('[t0] the boot hook presses the doorbell', () => {
      then('the session is watched and naught is delivered', async () => {
        const result = await setInstinctDaemonDoorbellPressed(
          {
            home: scene.home,
            press: genPress(scene),
            now: '2026-11-29T12:00:00.000Z',
            isStop: false,
            entry: DAEMON_ENTRY,
          },
          { spawnDaemon: () => undefined },
        );
        expect(result.delivered).toEqual([]);
        const { record } =
          await getOneInstinctDaemonRecord<InstinctDaemonSession>({
            path: asInstinctDaemonPaths({ home: scene.home }).sessionOf({
              sessionKey: SESSION_KEY,
            }),
          });
        expect(record?.generation).toEqual(1);
        expect(record?.roles).toEqual(['skeptic']);
      });
    });

    when('[t1] the stop hook presses the doorbell', () => {
      const run = useBeforeAll(() =>
        setInstinctDaemonDoorbellPressed(
          {
            home: scene.home,
            press: genPress(scene),
            now: '2026-11-29T12:00:00.000Z',
            isStop: true,
            entry: DAEMON_ENTRY,
          },
          { spawnDaemon: () => undefined },
        ),
      );

      then('it delivers the unsaid soft verdict and the hard one', () => {
        expect([...run.delivered].sort()).toEqual([
          '🫧 hard-said',
          '🫧 soft-unsaid',
        ]);
      });

      then(
        'it clears each delivered verdict, and keeps the said soft one',
        async () => {
          const files = await fs.readdir(
            asInstinctDaemonPaths({ home: scene.home }).outboxDirOf({
              sessionKey: SESSION_KEY,
            }),
          );
          expect(files).toEqual(['skeptic.soft-said.0-10.json']);
        },
      );
    });

    when('[t2] the stop hook presses again', () => {
      then('naught is delivered twice', async () => {
        const result = await setInstinctDaemonDoorbellPressed(
          {
            home: scene.home,
            press: genPress(scene),
            now: '2026-11-29T12:00:05.000Z',
            isStop: true,
            entry: DAEMON_ENTRY,
          },
          { spawnDaemon: () => undefined },
        );
        expect(result.delivered).toEqual([]);
      });
    });
  });

  given('[case2] a seat whose tree is bound to a route', () => {
    const scene = useBeforeAll(genScene);

    when('[t0] the stop hook presses with the bound route', () => {
      then(
        'the session record names the route, so the daemon reads its records',
        async () => {
          await setInstinctDaemonDoorbellPressed(
            {
              home: scene.home,
              press: {
                ...genPress(scene),
                route: '.behavior/v2026_11_29.demo',
              },
              now: '2026-11-29T12:00:00.000Z',
              isStop: true,
              entry: DAEMON_ENTRY,
            },
            { spawnDaemon: () => undefined },
          );
          const { record } =
            await getOneInstinctDaemonRecord<InstinctDaemonSession>({
              path: asInstinctDaemonPaths({ home: scene.home }).sessionOf({
                sessionKey: SESSION_KEY,
              }),
            });
          expect(record?.route).toEqual('.behavior/v2026_11_29.demo');
        },
      );
    });
  });
});
