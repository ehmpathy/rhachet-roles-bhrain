import { genTempDir, given, then, useBeforeAll, when } from 'test-fns';

import * as fs from 'node:fs';
import * as path from 'node:path';
import { asInstinctDaemonPaths } from './asInstinctDaemonPaths';
import { setInstinctDaemonRecord } from './setInstinctDaemonRecord';
import { setInstinctDaemonSessionPressed } from './setInstinctDaemonSessionPressed';
import { setInstinctDaemonSpawned } from './setInstinctDaemonSpawned';

const NOW = '2026-11-29T05:00:00.000Z';
const VERSION = '0.45.0';

/**
 * .what = a temp home and a temp repo, with the repo's instinct toggle set as asked
 */
const genScene = (input: { slug: string; enabled: boolean }) => {
  const home = genTempDir({ slug: `${input.slug}-home` });
  const repoRoot = genTempDir({ slug: `${input.slug}-repo` });
  fs.mkdirSync(path.join(repoRoot, '.meter'), { recursive: true });
  fs.writeFileSync(
    path.join(repoRoot, '.meter', 'instinct.of.json'),
    JSON.stringify({
      skeptic: {
        'claims-unread': input.enabled ? 'enabled' : 'disabled',
      },
    }),
  );
  return { home, repoRoot };
};

const pressOf = (input: { repoRoot: string }) => ({
  sessionKey: 'sess-abc',
  transcriptPath: path.join(input.repoRoot, 'sess.jsonl'),
  repoRoot: input.repoRoot,
  roles: ['skeptic'],
  brainEnv: null,
  cloneAddr: null,
  version: VERSION,
});

/**
 * .what = a stand-in daemon cli path, which the contract layer names in a real run
 */
const DAEMON_ENTRY = '/tmp/none/instinct._.daemon.js';

/**
 * .what = run the spawn guard with a launch that only counts
 */
const runSpawn = async (input: { home: string }) => {
  const launches: Array<{ home: string | null; entry: string }> = [];
  const result = await setInstinctDaemonSpawned(
    { home: input.home, version: VERSION, now: NOW, entry: DAEMON_ENTRY },
    { spawnDaemon: (launch) => launches.push(launch) },
  );
  return { ...result, launches };
};

describe('setInstinctDaemonSpawned', () => {
  given('[case1] no session is watched', () => {
    when('[t0] the spawn guard runs', () => {
      const out = useBeforeAll(async () => {
        const scene = genScene({ slug: 'spawn-case1', enabled: true });
        return runSpawn({ home: scene.home });
      });

      then('no daemon spawns: no work is owed', () => {
        expect(out.reason).toEqual('not-owed');
        expect(out.launches).toEqual([]);
      });
    });
  });

  given('[case2] a watched session whose repo has every instinct off', () => {
    when('[t0] the spawn guard runs', () => {
      const out = useBeforeAll(async () => {
        const scene = genScene({ slug: 'spawn-case2', enabled: false });
        await setInstinctDaemonSessionPressed({
          home: scene.home,
          press: pressOf(scene),
        });
        return runSpawn({ home: scene.home });
      });

      then('no daemon spawns: the session costs zero asks', () => {
        expect(out.reason).toEqual('not-owed');
        expect(out.launches).toEqual([]);
      });
    });
  });

  given('[case3] a watched session whose repo enables an instinct', () => {
    when('[t0] the spawn guard runs', () => {
      const out = useBeforeAll(async () => {
        const scene = genScene({ slug: 'spawn-case3', enabled: true });
        await setInstinctDaemonSessionPressed({
          home: scene.home,
          press: pressOf(scene),
        });
        const result = await runSpawn({ home: scene.home });
        const ledger = JSON.parse(
          fs.readFileSync(
            asInstinctDaemonPaths({ home: scene.home }).spawns,
            'utf-8',
          ),
        );
        return { ...result, ledger, home: scene.home };
      });

      then(
        'one daemon spawns, under the same home, at the entry it was handed',
        () => {
          expect(out.reason).toEqual('spawned');
          expect(out.launches).toEqual([
            { home: out.home, entry: DAEMON_ENTRY },
          ]);
        },
      );

      then('the spawn is counted in the ledger', () => {
        expect(out.ledger.spawnedAt).toEqual([NOW]);
      });
    });
  });

  given('[case4] a live owner already serves the version', () => {
    when('[t0] the spawn guard runs', () => {
      const out = useBeforeAll(async () => {
        const scene = genScene({ slug: 'spawn-case4', enabled: true });
        await setInstinctDaemonSessionPressed({
          home: scene.home,
          press: pressOf(scene),
        });
        await setInstinctDaemonRecord({
          path: asInstinctDaemonPaths({ home: scene.home }).ownerOf({
            version: VERSION,
          }),
          record: {
            schema: 1,
            version: VERSION,
            pid: 4242,
            heartbeatAt: NOW,
            generation: 1,
          },
        });
        return runSpawn({ home: scene.home });
      });

      then('no second daemon spawns', () => {
        expect(out.reason).toEqual('owner-live');
        expect(out.launches).toEqual([]);
      });
    });
  });

  given('[case5] the respawn budget is spent', () => {
    when('[t0] the spawn guard runs', () => {
      const out = useBeforeAll(async () => {
        const scene = genScene({ slug: 'spawn-case5', enabled: true });
        await setInstinctDaemonSessionPressed({
          home: scene.home,
          press: pressOf(scene),
        });
        await setInstinctDaemonRecord({
          path: asInstinctDaemonPaths({ home: scene.home }).spawns,
          record: {
            schema: 1,
            spawnedAt: [1, 2, 3, 4, 5].map((n) =>
              new Date(Date.parse(NOW) - n * 60_000).toJSON(),
            ),
          },
        });
        return { ...(await runSpawn({ home: scene.home })), home: scene.home };
      });

      then('no daemon spawns, and the reason names the budget', () => {
        expect(out.reason).toEqual('budget-spent');
        expect(out.launches).toEqual([]);
      });

      then('the refusal is logged where set --as alive points', () => {
        const log = fs.readFileSync(
          asInstinctDaemonPaths({ home: out.home }).log,
          'utf-8',
        );
        expect(log).toContain(
          `spawn-refused v${VERSION}: the respawn budget of`,
        );
      });
    });
  });

  given('[case6] five seats press at once, with no daemon live', () => {
    when('[t0] each runs the spawn guard', () => {
      const out = useBeforeAll(async () => {
        const scene = genScene({ slug: 'spawn-case6', enabled: true });
        await setInstinctDaemonSessionPressed({
          home: scene.home,
          press: pressOf(scene),
        });
        const results = await Promise.all(
          [1, 2, 3, 4, 5].map(() => runSpawn({ home: scene.home })),
        );
        const ledger = JSON.parse(
          fs.readFileSync(
            asInstinctDaemonPaths({ home: scene.home }).spawns,
            'utf-8',
          ),
        );
        return { results, ledger };
      });

      then('one daemon launches; the rest see its launch in flight', () => {
        const launched = out.results.flatMap((each) => each.launches);
        expect(launched).toHaveLength(1);
        expect(
          out.results.filter((each) => each.reason === 'launch-inflight'),
        ).toHaveLength(4);
      });

      then('one budget slot is spent, never five', () => {
        expect(out.ledger.spawnedAt).toEqual([NOW]);
      });
    });
  });
});
