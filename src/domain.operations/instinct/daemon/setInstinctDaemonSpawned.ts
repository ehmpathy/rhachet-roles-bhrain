import { spawn } from 'node:child_process';
import { appendFileSync, closeSync, mkdirSync, openSync } from 'node:fs';
import * as path from 'node:path';
import { asInstinctDaemonPaths } from './asInstinctDaemonPaths';
import { asInstinctDaemonSpawnEnv } from './asInstinctDaemonSpawnEnv';
import { getAllInstinctDaemonSessionsOwed } from './getAllInstinctDaemonSessionsOwed';
import { getOneInstinctDaemonRecord } from './getOneInstinctDaemonRecord';
import { INSTINCT_DAEMON_LIMITS } from './INSTINCT_DAEMON_LIMITS';
import { INSTINCT_DAEMON_SPAWN_MARKER } from './INSTINCT_DAEMON_SPAWN_MARKER';
import {
  INSTINCT_DAEMON_SCHEMA,
  type InstinctDaemonLaunch,
  type InstinctDaemonOwner,
} from './InstinctDaemonRecord';
import { isInstinctDaemonLaunchInflight } from './isInstinctDaemonLaunchInflight';
import { isInstinctDaemonOwnerLive } from './isInstinctDaemonOwnerLive';
import { setInstinctDaemonLogLines } from './setInstinctDaemonLogLines';
import { setInstinctDaemonRecord } from './setInstinctDaemonRecord';
import { setInstinctDaemonSpawnCounted } from './setInstinctDaemonSpawnCounted';
import { withInstinctDaemonHold } from './withInstinctDaemonHold';

/**
 * .what = start a detached daemon process that outlives the hook
 * .why = the hook returns at once; the daemon lives on and judges the session as it grows
 *
 * .note = the child's stdout and stderr append to `daemon.log`, so a crash before the daemon's
 *         first logged line still leaves its cause where an operator reads (the peer:
 *         `spawnRouteReminderDaemon`). a spawn fault can fire after this returns; it is named on
 *         stderr and in the log, never swallowed (rule.forbid.failhide)
 */
const setDaemonProcessSpawned = (input: {
  home: string | null;
  entry: string;
}): void => {
  const { log } = asInstinctDaemonPaths({ home: input.home });
  mkdirSync(path.dirname(log), { recursive: true });
  const fd = openSync(log, 'a');
  try {
    const child = spawn(
      process.execPath,
      [
        '-e',
        `import(${JSON.stringify(input.entry)}).then(m => m.instinctDaemon())`,
        '--',
        'run',
      ],
      {
        detached: true,
        stdio: ['ignore', fd, fd],
        env: asInstinctDaemonSpawnEnv({
          env: process.env,
          home: input.home,
          marker: INSTINCT_DAEMON_SPAWN_MARKER,
        }),
      },
    );
    child.on('error', (error: Error) => {
      const line = `💥 MalfunctionError: instinct daemon failed to spawn: ${error.message}`;
      process.stderr.write(`${line}\n`);
      appendFileSync(log, `${new Date().toJSON()} spawn-error ${line}\n`);
    });
    child.unref();
  } finally {
    // the child holds its own copy of the log fd; the parent's copy closes here
    closeSync(fd);
  }
};

/**
 * .what = spawn the daemon of `version`, only when it is owed and none serves it
 * .why = four guards, each named in the result: a live owner already serves the version; a launch
 *        is in flight and its child has not yet claimed; no session of this version has an
 *        instinct on (the one work predicate, so a spawn never exits at once); the machine-wide
 *        respawn budget is spent
 *
 * .note = the guards, the count, and the launch watermark run under one hold per version, so a
 *         fleet that presses at once launches one daemon and spends one slot, never one each
 * .note = a refusal on budget is logged to `daemon.log`, so the line `set --as alive` points to
 *         is there to read
 * .note = the process launch is injected, so a test counts spawns without a fork
 * .note = `entry` is the daemon's cli module, named by the contract layer that owns it
 */
export const setInstinctDaemonSpawned = async (
  input: { home: string | null; version: string; now: string; entry: string },
  context?: {
    spawnDaemon?: (input: { home: string | null; entry: string }) => void;
  },
): Promise<{
  spawned: boolean;
  reason:
    | 'owner-live'
    | 'launch-inflight'
    | 'not-owed'
    | 'budget-spent'
    | 'spawned';
}> => {
  const paths = asInstinctDaemonPaths({ home: input.home });
  return withInstinctDaemonHold(
    { locks: paths.locks, key: `spawn.v${input.version}` },
    async () => {
      // a live owner serves the version already
      const { record: owner } =
        await getOneInstinctDaemonRecord<InstinctDaemonOwner>({
          path: paths.ownerOf({ version: input.version }),
        });
      if (
        isInstinctDaemonOwnerLive({
          owner,
          now: input.now,
          staleMs: INSTINCT_DAEMON_LIMITS.staleMs,
        })
      )
        return { spawned: false, reason: 'owner-live' as const };

      // a child launched within the stale window has not claimed yet: it will
      const { record: launch } =
        await getOneInstinctDaemonRecord<InstinctDaemonLaunch>({
          path: paths.launchOf({ version: input.version }),
        });
      if (
        isInstinctDaemonLaunchInflight({
          launch,
          now: input.now,
          staleMs: INSTINCT_DAEMON_LIMITS.staleMs,
        })
      )
        return { spawned: false, reason: 'launch-inflight' as const };

      // no session of this version needs a judge
      const owed = await getAllInstinctDaemonSessionsOwed({
        home: input.home,
        version: input.version,
      });
      if (owed.length === 0)
        return { spawned: false, reason: 'not-owed' as const };

      // the respawn budget caps a crash loop; a refusal is logged where the fix points
      const budget = await setInstinctDaemonSpawnCounted({
        home: input.home,
        now: input.now,
        perHour: INSTINCT_DAEMON_LIMITS.respawnsPerHour,
      });
      if (!budget.allowed) {
        await setInstinctDaemonLogLines({
          log: paths.log,
          lines: [
            `${input.now} spawn-refused v${input.version}: the respawn budget of ${INSTINCT_DAEMON_LIMITS.respawnsPerHour} per hour is spent; the oldest slot frees within the hour`,
          ],
          capBytes: INSTINCT_DAEMON_LIMITS.logCapBytes,
        });
        return { spawned: false, reason: 'budget-spent' as const };
      }

      // the watermark first, then the launch: a peer press that meets it waits for the claim
      await setInstinctDaemonRecord({
        path: paths.launchOf({ version: input.version }),
        record: {
          schema: INSTINCT_DAEMON_SCHEMA,
          version: input.version,
          launchedAt: input.now,
        },
      });
      (context?.spawnDaemon ?? setDaemonProcessSpawned)({
        home: input.home,
        entry: input.entry,
      });
      return { spawned: true, reason: 'spawned' as const };
    },
  );
};
