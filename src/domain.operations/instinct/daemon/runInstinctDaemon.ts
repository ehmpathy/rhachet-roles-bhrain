import { rm } from 'node:fs/promises';
import { asInstinctDaemonFaultDetail } from './asInstinctDaemonFaultDetail';
import { asInstinctDaemonLogLinesKept } from './asInstinctDaemonLogLinesKept';
import { asInstinctDaemonPaths } from './asInstinctDaemonPaths';
import { getAllInstinctDaemonSessionsHandedUp } from './getAllInstinctDaemonSessionsHandedUp';
import { getAllInstinctDaemonSessionsOwed } from './getAllInstinctDaemonSessionsOwed';
import { getOneInstinctDaemonBootFault } from './getOneInstinctDaemonBootFault';
import { getOneInstinctDaemonHomeFound } from './getOneInstinctDaemonHomeFound';
import { getOneInstinctDaemonRecord } from './getOneInstinctDaemonRecord';
import { getOneInstinctDaemonStateDirFound } from './getOneInstinctDaemonStateDirFound';
import { INSTINCT_DAEMON_LIMITS } from './INSTINCT_DAEMON_LIMITS';
import type { InstinctDaemonRangeUnlanded } from './InstinctDaemonRangeUnlanded';
import type {
  InstinctDaemonOwner,
  InstinctDaemonSession,
} from './InstinctDaemonRecord';
import { isInstinctDaemonIdle } from './isInstinctDaemonIdle';
import { isInstinctDaemonTickOfWork } from './isInstinctDaemonTickOfWork';
import { setAllInstinctDaemonOutboxesSaid } from './setAllInstinctDaemonOutboxesSaid';
import { setInstinctDaemonLogLines } from './setInstinctDaemonLogLines';
import type {
  InstinctDaemonSay,
  InstinctDaemonSayEvent,
} from './setInstinctDaemonOutboxSaid';
import { setInstinctDaemonOwnerClaimed } from './setInstinctDaemonOwnerClaimed';
import {
  type InstinctDaemonAsk,
  type InstinctDaemonTickEvent,
  stepInstinctDaemonTick,
} from './stepInstinctDaemonTick';
import { withInstinctDaemonHold } from './withInstinctDaemonHold';
import { withInstinctDaemonOwnerBeat } from './withInstinctDaemonOwnerBeat';

/**
 * .what = why a daemon stopped
 */
export type InstinctDaemonExit =
  | 'boot-fault'
  | 'owner-lost'
  | 'state-gone'
  | 'home-lost'
  | 'not-owed'
  | 'idle'
  | 'tick-fault';

/**
 * .what = one tick's events as log lines
 */
const asLogLinesOfTick = (input: {
  tick: InstinctDaemonTickEvent[];
  say: InstinctDaemonSayEvent[];
}): string[] => [
  ...input.tick.map(
    (event) =>
      `${event.event} ${event.sessionKey} ${event.role}${event.slug ? `.${event.slug}` : ''} ${event.detail}`,
  ),
  ...input.say.map(
    (event) =>
      `say.${event.event} ${event.sessionKey} ${event.file} ${event.detail}`,
  ),
];

/**
 * .what = one log line per session this daemon served last tick that now names a higher version
 * .why = a handed-up session leaves the owed set in silence; the line tells an operator where it
 *        went. keyed on what was served, so a session that was never this daemon's logs naught,
 *        and each handoff logs once: the tick after, it is no longer among the served
 */
const asLogLinesOfHandoff = (input: {
  served: string[];
  handedUp: InstinctDaemonSession[];
}): string[] =>
  input.handedUp
    .filter((session) => input.served.includes(session.sessionKey))
    .map((session) => `handoff ${session.sessionKey} * to v${session.version}`);

/**
 * .what = release this daemon's owner record, so the next press spawns at once
 * .why = a clean exit need not wait out the stale window; a record another daemon holds is left
 */
const setOwnerReleased = async (input: {
  home: string | null;
  version: string;
  pid: number;
}): Promise<void> => {
  const paths = asInstinctDaemonPaths({ home: input.home });
  const file = paths.ownerOf({ version: input.version });
  await withInstinctDaemonHold(
    { locks: paths.locks, key: `owner.v${input.version}` },
    async () => {
      const { record } = await getOneInstinctDaemonRecord<InstinctDaemonOwner>({
        path: file,
      });
      if (record?.pid === input.pid) await rm(file, { force: true });
    },
  );
};

/**
 * .what = the daemon's life: claim the version, then tick until an exit fires
 * .why = each tick beats the owner, judges what grew, says what was judged, and logs it; four
 *        exits bound its life, each logged, so a daemon never outlives its work (no infinite loop)
 *
 * .note = the exits: another daemon took the version; the state dir was removed; no session of
 *         this version is owed and every outbox is said; or no ask and no say for the idle window
 * .note = time, sleep, ask, and say are injected, so a test drives the loop to each exit
 */
export const runInstinctDaemon = async (
  input: { home: string | null; version: string; pid: number },
  context?: {
    now?: () => Date;
    sleep?: (ms: number) => Promise<void>;
    ask?: InstinctDaemonAsk;
    say?: InstinctDaemonSay;
    flush?: { reachMs: number; capChars: number };

    /**
     * .what = why this daemon cannot work, read once at boot; null if sound
     */
    bootFault?: () => Promise<string | null>;

    /**
     * .what = whether the daemon still stands where it was spawned; read once per tick
     */
    homeFound?: () => boolean;
  },
): Promise<{ exit: InstinctDaemonExit; ticks: number }> => {
  const now = context?.now ?? (() => new Date());
  const sleep =
    context?.sleep ??
    ((ms: number) => new Promise<void>((done) => setTimeout(done, ms)));
  const homeFound =
    context?.homeFound ??
    (() => getOneInstinctDaemonHomeFound({ codeFile: __filename }));
  const paths = asInstinctDaemonPaths({ home: input.home });
  const startedAt = now();

  const log = async (lines: string[], lastSaidAt: Record<string, string>) => {
    const kept = asInstinctDaemonLogLinesKept({
      lines,
      lastSaidAt,
      now: now(),
      quietMs: INSTINCT_DAEMON_LIMITS.logQuietMs,
    });
    await setInstinctDaemonLogLines({
      log: paths.log,
      lines: kept.kept.map(
        (line) => `${line} [v${input.version} pid ${input.pid}]`,
      ),
      capBytes: INSTINCT_DAEMON_LIMITS.logCapBytes,
    });
    return kept.lastSaidAt;
  };
  const exitWith = async (
    exit: InstinctDaemonExit,
    state: { ticks: number; lastSaidAt: Record<string, string> },
  ) => {
    await log([`exit ${exit} after ${state.ticks} ticks`], state.lastSaidAt);
    if (exit === 'idle' || exit === 'not-owed' || exit === 'home-lost')
      await setOwnerReleased(input);
    return { exit, ticks: state.ticks };
  };

  // boot: one line per process, then the probe, before the claim; a fault leaves the version free
  const bootFault = await (
    context?.bootFault ??
    (() => getOneInstinctDaemonBootFault({ pathEnv: process.env.PATH ?? null }))
  )();
  if (!getOneInstinctDaemonStateDirFound({ dir: paths.dir }))
    return { exit: 'state-gone' as const, ticks: 0 };
  await log([`boot started ${startedAt.toJSON()}`], {});
  if (bootFault) {
    await log([`boot-fault ${bootFault}`], {});
    return exitWith('boot-fault', { ticks: 0, lastSaidAt: {} });
  }

  // one tick; it returns the state for the next, or the exit that fired
  const tickOnce = async (state: {
    ticks: number;
    lastWorkAt: Date;
    firstSeen: Record<string, string>;
    unlanded: Record<string, InstinctDaemonRangeUnlanded>;
    lastSaidAt: Record<string, string>;

    /**
     * .what = the keys of the sessions this daemon owed after its prior tick
     * .why = a handoff is a session that left this set for a higher version; the set says which
     *        sessions were this daemon's to hand on
     */
    served: string[];
  }): Promise<
    { exit: InstinctDaemonExit; ticks: number } | { next: typeof state }
  > => {
    if (!getOneInstinctDaemonStateDirFound({ dir: paths.dir }))
      return exitWith('state-gone', state);

    // the worktree it was spawned from is gone: every ask would fault, so yield to a fresh spawn
    if (!homeFound()) return exitWith('home-lost', state);

    // beat the owner record; a refusal means another daemon took the version
    const beatOwner = () =>
      setInstinctDaemonOwnerClaimed({
        home: input.home,
        version: input.version,
        pid: input.pid,
        now: now().toJSON(),
        staleMs: INSTINCT_DAEMON_LIMITS.staleMs,
      });
    const beat = await beatOwner();
    if (!beat.claimed) return exitWith('owner-lost', state);

    // judge, and say each seat's verdicts the moment its own walk ends, so one seat's slow judge
    // never holds another seat's wake; the owner is beaten all the while, so a long tick never
    // reads as stale
    const held = await withInstinctDaemonOwnerBeat(
      { beat: beatOwner, everyMs: INSTINCT_DAEMON_LIMITS.staleMs / 3 },
      async () => {
        // .note = deliberate mutation: the say events of each session, gathered as each lands
        const sayEvents: InstinctDaemonSayEvent[] = [];
        const tick = await stepInstinctDaemonTick(
          {
            home: input.home,
            owner: beat.owner,
            now: now(),
            firstSeen: state.firstSeen,
            unlanded: state.unlanded,
          },
          {
            ask: context?.ask,
            flush: context?.flush,
            onSessionJudged: async ({ session }) => {
              const said = await setAllInstinctDaemonOutboxesSaid(
                { home: input.home, sessions: [session] },
                { say: context?.say },
              );
              sayEvents.push(...said.events);
            },
          },
        );
        const sessions = await getAllInstinctDaemonSessionsOwed({
          home: input.home,
          version: input.version,
        });
        const handedUp = await getAllInstinctDaemonSessionsHandedUp({
          home: input.home,
          version: input.version,
        });
        return { tick, sessions, sayEvents, handedUp };
      },
    );
    const { tick, sessions, sayEvents, handedUp } = held.result;
    const lastSaidAt = await log(
      [
        ...asLogLinesOfTick({ tick: tick.events, say: sayEvents }),
        ...asLogLinesOfHandoff({ served: state.served, handedUp }),
      ],
      state.lastSaidAt,
    );
    const ticks = state.ticks + 1;

    // a beat refused mid-tick: another daemon took the version, so this one yields it
    if (held.isOwnerLost) return exitWith('owner-lost', { ticks, lastSaidAt });

    // no session of this version is owed: the work is done; an unsaid outbox waits for its stop
    if (sessions.length === 0)
      return exitWith('not-owed', { ticks, lastSaidAt });

    // idle: no ask and no say for the idle window
    const isWork = isInstinctDaemonTickOfWork({
      tickEvents: tick.events,
      sayEvents,
    });
    const lastWorkAt = isWork ? now() : state.lastWorkAt;
    if (
      isInstinctDaemonIdle({
        now: now(),
        lastWorkAt,
        idleExitMs: INSTINCT_DAEMON_LIMITS.idleExitMs,
      })
    )
      return exitWith('idle', { ticks, lastSaidAt });

    return {
      next: {
        ticks,
        lastWorkAt,
        firstSeen: tick.firstSeen,
        unlanded: tick.unlanded,
        lastSaidAt,
        served: sessions.map((session) => session.sessionKey),
      },
    };
  };

  // .note = deliberate mutation: a flat loop holds one state, so a daemon that lives for hours
  //         never grows a promise chain; each pass replaces the state whole
  const loop: { state: Parameters<typeof tickOnce>[0]; faults: number } = {
    state: {
      ticks: 0,
      lastWorkAt: startedAt,
      firstSeen: {},
      unlanded: {},
      lastSaidAt: {},
      served: [],
    },
    faults: 0,
  };
  for (;;) {
    // a tick that throws (an owner claim that timed out, a log write) is logged and retried;
    // the bound turns a fault that persists into an exit, never a loop that spins on it
    const result = await tickOnce(loop.state).catch((error: unknown) => ({
      fault: asInstinctDaemonFaultDetail({ error }),
    }));
    if ('fault' in result) {
      loop.faults += 1;
      await log([`tick-fault ${result.fault}`], loop.state.lastSaidAt);
      if (loop.faults >= INSTINCT_DAEMON_LIMITS.tickFaultsToExit)
        return exitWith('tick-fault', loop.state);
      await sleep(INSTINCT_DAEMON_LIMITS.tickMs);
      continue;
    }
    if ('exit' in result) return result;
    loop.state = result.next;
    loop.faults = 0;
    await sleep(INSTINCT_DAEMON_LIMITS.tickMs);
  }
};
