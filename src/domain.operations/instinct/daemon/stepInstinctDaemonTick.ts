import { MalfunctionError } from 'helpful-errors';

import { withDeadline } from '@src/domain.operations/review/withDeadline';
import { isErrnoOfCode } from '@src/infra/fs/isErrnoOfCode';

import { readFile, stat } from 'node:fs/promises';
import * as path from 'node:path';
import { asInstinctNudgeText } from '../asInstinctNudgeText';
import type { InstinctNudge, InstinctOfRole } from '../asInstinctsConfig';
import {
  INSTINCT_ASK_ARTIFACT,
  type InstinctAskArgsRecord,
} from '../meter/InstinctAskRecord';
import { INSTINCT_ASK_CONTEXT_DEFAULT } from '../stepInstinct';
import { stepInstinctOfEntry } from '../stepInstinctOfEntry';
import { asInstinctAskKey } from './asInstinctAskKey';
import { asInstinctDaemonFaultDetail } from './asInstinctDaemonFaultDetail';
import { asInstinctDaemonInstinctsOfRoles } from './asInstinctDaemonInstinctsOfRoles';
import { asInstinctDaemonReadStart } from './asInstinctDaemonReadStart';
import { asInstinctDaemonSessionRoute } from './asInstinctDaemonSessionRoute';
import { asInstinctDaemonTickPartsMerged } from './asInstinctDaemonTickPartsMerged';
import {
  asInstinctDaemonTurnsPastCursor,
  type InstinctDaemonTurn,
} from './asInstinctDaemonTurnsPastCursor';
import { getAllInstinctDaemonCursorsOfInstincts } from './getAllInstinctDaemonCursorsOfInstincts';
import { getAllInstinctDaemonRolePlans } from './getAllInstinctDaemonRolePlans';
import { getAllInstinctDaemonSessionsOfTornToggles } from './getAllInstinctDaemonSessionsOfTornToggles';
import { getAllInstinctDaemonSessionsOwed } from './getAllInstinctDaemonSessionsOwed';
import { getOneInstinctDaemonCursorFresh } from './getOneInstinctDaemonCursorFresh';
import { getOneInstinctDaemonLineAt } from './getOneInstinctDaemonLineAt';
import { getOneInstinctDaemonSlice } from './getOneInstinctDaemonSlice';
import { INSTINCT_DAEMON_FLUSH } from './INSTINCT_DAEMON_FLUSH';
import { INSTINCT_DAEMON_LIMITS } from './INSTINCT_DAEMON_LIMITS';
import type { InstinctDaemonRangeUnlanded } from './InstinctDaemonRangeUnlanded';
import type {
  InstinctDaemonCursor,
  InstinctDaemonOwner,
  InstinctDaemonSession,
} from './InstinctDaemonRecord';
import { isInstinctDaemonBreakerOpen } from './isInstinctDaemonBreakerOpen';
import { isInstinctDaemonTranscriptRewritten } from './isInstinctDaemonTranscriptRewritten';
import { isInstinctDaemonTurnDue } from './isInstinctDaemonTurnDue';
import { setInstinctDaemonBreakerCounted } from './setInstinctDaemonBreakerCounted';
import { setInstinctDaemonBreakerNoticed } from './setInstinctDaemonBreakerNoticed';
import { setInstinctDaemonTurnJudged } from './setInstinctDaemonTurnJudged';

/**
 * .what = one ask of one instinct over one batch, to the verdict text the seat would hear
 * .why = injected, so a tick runs end to end in a test with no brain; the default asks through
 *        the same `stepInstinctOfEntry` the hand run asks through
 */
export type InstinctDaemonAsk = (input: {
  session: InstinctDaemonSession;
  role: string;
  roleLink: string;
  instinct: InstinctOfRole;
  nudge: InstinctNudge;
  isRecordsOwner: boolean;
  entries: Record<string, unknown>[];

  /**
   * .what = the byte range this ask judges; a retry of a range whose verdict never landed asks
   *         the same range, so the ask keys its claim marks on it
   */
  range: { from: number; to: number };
}) => Promise<{
  text: string | null;

  /**
   * .what = paths the judged text cites that the instinct's `cites` globs do not cover
   * .why = the judge never read them, so the daemon logs one line: a glob to widen, or a cite
   *        the seat made outside the records the role keeps
   */
  citesOutsideGlob: string[];

  /**
   * .what = whether the brain ask faulted, so `text` voices the record-check facts alone
   * .why = the facts still ship, yet the breaker must count the fault, never a clean ask
   */
  isBrainFaulted: boolean;

  /**
   * .what = whether a brain was asked at all; a prefilter skip or a plan asks none
   * .why = the breaker counts brain outcomes only, so a run of skips never reads as a clean
   *        ask that resets a login's fault count
   */
  isBrainAsked: boolean;
}>;

/**
 * .what = the cites outside the glob an ask recorded in its trail, or none where no trail opened
 * .why = the ask already writes them to `input.args.json`; a read keeps one source for the list
 */
const getAllCitesOutsideGlobOfTrail = async (input: {
  logDir: string | null;
}): Promise<string[]> => {
  if (!input.logDir) return [];
  const raw = await readFile(
    path.join(input.logDir, INSTINCT_ASK_ARTIFACT.args),
    'utf8',
  ).catch((error: unknown) => {
    if (isErrnoOfCode({ error, code: 'ENOENT' })) return null;
    throw error;
  });
  if (raw === null) return [];

  // the trail is this package's own write, and an older one may lack the field
  const record: Partial<InstinctAskArgsRecord> = JSON.parse(raw);
  return record.citesOutsideGlob ?? [];
};

/**
 * .what = the brain context the daemon asks through: the default brain, at the daemon's own clock
 * .why = the ask's default timeout derives from the Stop hook's kill clock, and the daemon runs
 *        under no hook; its brain call gets the daemon's deadline, 5s short, so the call's own
 *        timeout fires first and lands its fault in the ask's trail
 */
const ASK_CONTEXT_OF_DAEMON = {
  ...INSTINCT_ASK_CONTEXT_DEFAULT,
  askTimeoutMs: INSTINCT_DAEMON_LIMITS.askDeadlineMs - 5_000,
};

/**
 * .what = the default ask: one instinct over one batch, through the hand run's own step
 * .why = the daemon and the hand run judge through one path, so a verdict reads the same from
 *        either; the cites the judge never read come back from the ask's trail
 */
const askInstinctOfTurn: InstinctDaemonAsk = async (input) => {
  const result = await stepInstinctOfEntry(
    {
      repoRoot: input.session.repoRoot,
      roleLink: input.roleLink,
      role: input.role,
      instinct: input.instinct,
      transcriptPath: input.session.transcriptPath,
      route: asInstinctDaemonSessionRoute({ session: input.session }),
      nudge: input.nudge,
      isRecordsOwner: input.isRecordsOwner,
      logDir: null,
      entries: input.entries,
      askKey: asInstinctAskKey({
        sessionKey: input.session.sessionKey,
        range: input.range,
      }),
    },
    ASK_CONTEXT_OF_DAEMON,
  );
  if (result.status === 'planned')
    return {
      text: null,
      citesOutsideGlob: [],
      isBrainFaulted: false,
      isBrainAsked: false,
    };
  const citesOutsideGlob = await getAllCitesOutsideGlobOfTrail({
    logDir: result.logDir,
  });
  const isBrainAsked = result.status === 'asked';
  const isBrainFaulted =
    result.status === 'asked' ? result.isBrainFaulted : false;
  if (result.concerns.length === 0)
    return { text: null, citesOutsideGlob, isBrainFaulted, isBrainAsked };
  return {
    text: asInstinctNudgeText({
      instinct: input.instinct,
      concerns: result.concerns,
      contradictions: result.contradictions,
    }),
    citesOutsideGlob,
    isBrainFaulted,
    isBrainAsked,
  };
};

/**
 * .what = one event of a tick, for `daemon.log`
 */
export interface InstinctDaemonTickEvent {
  sessionKey: string;
  role: string;
  slug: string | null;
  event:
    | 'asked'
    | 'relanded'
    | 'cites-outside'
    | 'held'
    | 'skipped-empty'
    | 'discarded'
    | 'rewritten'
    | 'breaker-open'
    | 'toggle-torn'
    | 'fault';
  detail: string;
}

/**
 * .what = the key a turn's first sight is remembered under, for a line that carries no timestamp
 */
const asFirstSeenKey = (input: {
  sessionKey: string;
  role: string;
  slug: string;
  turnFrom: number;
}): string =>
  `${input.sessionKey}.${input.role}.${input.slug}.${input.turnFrom}`;

/**
 * .what = the cursor past one judged turn
 * .why = a closed turn moves the cursor and its turn start past it; an open one keeps the turn
 *        start, so the next ask of the same turn still reads its prompt as context
 */
const asCursorPastTurn = (input: {
  cursor: InstinctDaemonCursor;
  turn: InstinctDaemonTurn;
}): InstinctDaemonCursor => ({
  schema: input.cursor.schema,
  offset: input.turn.to,
  turnFrom: input.turn.isComplete ? input.turn.to : input.turn.turnFrom,
});

/**
 * .what = one tick of the daemon of `version`: every owed session, every enabled instinct, each
 *         due turn asked once, its verdict queued, its cursor moved
 * .why = the transcript is read once per session, from the earliest cursor of its instincts;
 *        each instinct then judges only what lies past its own cursor (the watermark), so an
 *        autonomous turn's cost grows with its new text, never with the square of its stops
 *
 * .note = turns within one instinct run in order, and a held turn stops that instinct's walk, so
 *         a cursor never skips an unjudged range; instincts of a session pour concurrently
 * .note = a fault in one instinct is an event, never a halt of the tick
 */
export const stepInstinctDaemonTick = async (
  input: {
    home: string | null;
    owner: InstinctDaemonOwner;
    now: Date;

    /**
     * .what = when the tick first saw each turn that carries no timestamp
     */
    firstSeen: Record<string, string>;

    /**
     * .what = each range whose cursor failed to land: the tries, and whether its verdict is out
     * .why = a range whose verdict is in the outbox is never asked again, only its cursor re-lands,
     *        so a retry neither re-bills nor re-says; past a cap the range is held. the memory lives
     *        in the daemon, apart from the store whose write failed
     */
    unlanded: Record<string, InstinctDaemonRangeUnlanded>;
  },
  context?: {
    ask?: InstinctDaemonAsk;
    flush?: { reachMs: number; capChars: number };

    /**
     * .what = the bound on one brain ask; a test shortens it to trip the deadline
     */
    askDeadlineMs?: number;

    /**
     * .what = called once per session, the moment that session's walk ends
     * .why = the say of one seat's verdicts waits on its own judge alone, never on the slowest
     *        judge of every other seat (the daemon passes its outbox say here)
     */
    onSessionJudged?: (input: {
      session: InstinctDaemonSession;
    }) => Promise<void>;
  },
): Promise<{
  events: InstinctDaemonTickEvent[];
  firstSeen: Record<string, string>;
  unlanded: Record<string, InstinctDaemonRangeUnlanded>;
  sessions: number;
}> => {
  const ask = context?.ask ?? askInstinctOfTurn;
  const flush = context?.flush ?? INSTINCT_DAEMON_FLUSH;
  const askDeadlineMs =
    context?.askDeadlineMs ?? INSTINCT_DAEMON_LIMITS.askDeadlineMs;
  const sessions = await getAllInstinctDaemonSessionsOwed({
    home: input.home,
    version: input.owner.version,
  });

  // one session's whole work: its roles, its breaker, one read, each instinct's walk
  const runSession = async (
    session: InstinctDaemonSession,
  ): Promise<{
    events: InstinctDaemonTickEvent[];
    firstSeen: Record<string, string>;
    unlanded: Record<string, InstinctDaemonRangeUnlanded>;
  }> => {
    // each role's enabled instincts, at the nudge its gate earned
    const roles = await getAllInstinctDaemonRolePlans({
      repoRoot: session.repoRoot,
      roles: session.roles,
    });
    const instincts = asInstinctDaemonInstinctsOfRoles({ roles });
    if (instincts.length === 0)
      return { events: [], firstSeen: {}, unlanded: {} };

    // an open breaker skips the session: its login failed K asks in a row; the seat is told once
    const isBreakerOpen = await isInstinctDaemonBreakerOpen({
      home: input.home,
      brainEnv: session.brainEnv,
    });
    if (isBreakerOpen) {
      const notice = await setInstinctDaemonBreakerNoticed({
        home: input.home,
        session,
      });
      return {
        events: [
          {
            sessionKey: session.sessionKey,
            role: '*',
            slug: null,
            event: 'breaker-open' as const,
            detail: `brain env ${session.brainEnv ?? 'default'}${notice.isNoticed ? ', seat told' : ''}; close via rhx instinct._.daemon set --as alive`,
          },
        ],
        firstSeen: {},
        unlanded: {},
      };
    }

    // each instinct's cursor; an absent one starts fresh at the last prompt
    const cursors = await getAllInstinctDaemonCursorsOfInstincts({
      home: input.home,
      sessionKey: session.sessionKey,
      instincts,
    });

    // a transcript shorter than every held cursor was rewritten under them: each starts fresh
    const { size: sizeAtStart } = await stat(session.transcriptPath);
    const isRewritten = isInstinctDaemonTranscriptRewritten({
      cursors,
      size: sizeAtStart,
    });
    const cursorsHeld = cursors.map((cursor) => (isRewritten ? null : cursor));

    // an absent or rewritten cursor starts at the last prompt, found by a pass that holds one
    // line, so the slice never holds the session's whole past (a long one would exhaust the heap)
    const cursorFresh = cursorsHeld.includes(null)
      ? await getOneInstinctDaemonCursorFresh({
          transcriptPath: session.transcriptPath,
        })
      : null;
    const cursorsStart: InstinctDaemonCursor[] = cursorFresh
      ? cursorsHeld.map((cursor) => cursor ?? cursorFresh)
      : cursorsHeld.flatMap((cursor) => (cursor ? [cursor] : []));

    // one read, from the earliest start; a fresh cursor is persisted below so the next tick holds it
    const from = asInstinctDaemonReadStart({ cursors: cursorsStart });
    const slice = await getOneInstinctDaemonSlice({
      transcriptPath: session.transcriptPath,
      from,
    });

    // one instinct's whole walk, from its cursor to the first turn not due
    const runOneUnguarded = async (
      each: (typeof instincts)[number],
      index: number,
    ): Promise<{
      events: InstinctDaemonTickEvent[];
      seen: Record<string, string>;
      unlanded: Record<string, InstinctDaemonRangeUnlanded>;
    }> => {
      // .note = deliberate mutation: `events`, `seen`, and `unlanded` gather this one walk's log
      //         lines, first-seen marks, and unlanded counts, scoped to this call, returned at its end
      const cursorHeld = cursorsHeld[index] ?? null;
      const cursorStart = cursorsStart[index]!;
      const events: InstinctDaemonTickEvent[] = isRewritten
        ? [
            {
              sessionKey: session.sessionKey,
              role: each.role,
              slug: each.instinct.slug,
              event: 'rewritten',
              detail: `transcript ${sizeAtStart}B under cursor ${cursors[index]?.offset}B; cursor starts fresh at ${cursorStart.offset}B`,
            },
          ]
        : [];
      const seen: Record<string, string> = {};
      const unlanded: Record<string, InstinctDaemonRangeUnlanded> = {};

      // a fresh cursor lands at once, so a held first turn does not re-read the first byte
      // each tick, and a rewrite is logged once, never per tick
      if (!cursorHeld) {
        const persisted = await setInstinctDaemonTurnJudged({
          home: input.home,
          session,
          owner: input.owner,
          role: each.role,
          slug: each.instinct.slug,
          range: { from: cursorStart.offset, to: cursorStart.offset },
          verdict: null,
          cursorNext: cursorStart,
        });
        if (!persisted.landed)
          return {
            events: [
              ...events,
              {
                sessionKey: session.sessionKey,
                role: each.role,
                slug: each.instinct.slug,
                event: 'discarded' as const,
                detail: persisted.reason,
              },
            ],
            seen,
            unlanded,
          };
      }

      // an open turn's prompt sits behind the read start; it rides as context, read alone
      const prompt =
        cursorStart.turnFrom < from
          ? await getOneInstinctDaemonLineAt({
              transcriptPath: session.transcriptPath,
              at: cursorStart.turnFrom,
            })
          : null;
      const turns = asInstinctDaemonTurnsPastCursor({
        lines: prompt ? [prompt, ...slice.lines] : slice.lines,
        cursor: cursorStart,
      });

      // walk the turns in order; the first one not due stops the walk
      const walk = async (
        cursor: InstinctDaemonCursor,
        rest: InstinctDaemonTurn[],
      ): Promise<void> => {
        const [turn, ...after] = rest;
        if (!turn) return;
        const base = {
          sessionKey: session.sessionKey,
          role: each.role,
          slug: each.instinct.slug,
        };
        const key = asFirstSeenKey({ ...base, turnFrom: turn.turnFrom });
        const firstSeenAt = new Date(
          input.firstSeen[key] ?? input.now.toJSON(),
        );
        const cursorNext = asCursorPastTurn({ cursor, turn });
        const range = { from: cursor.offset, to: turn.to };

        // a turn with no seat text moves the cursor with no ask, once it is closed
        if (turn.chars === 0) {
          if (!turn.isComplete) return;
          const skipped = await setInstinctDaemonTurnJudged({
            home: input.home,
            session,
            owner: input.owner,
            role: each.role,
            slug: each.instinct.slug,
            range,
            verdict: null,
            cursorNext,
          });

          // a skip that did not land is a moved session or a lost owner: the walk stops there
          if (!skipped.landed) {
            events.push({
              ...base,
              event: 'discarded',
              detail: skipped.reason,
            });
            return;
          }
          events.push({
            ...base,
            event: 'skipped-empty',
            detail: `${range.from}-${range.to}`,
          });
          return walk(cursorNext, after);
        }

        // an open turn waits for the cache reach or the cap
        const isDue = isInstinctDaemonTurnDue({
          turn,
          now: input.now,
          firstSeenAt,
          flush,
        });
        if (!isDue) {
          seen[key] = firstSeenAt.toJSON();
          events.push({
            ...base,
            event: 'held',
            // keyed on the turn, never its size, so the log's quiet window keeps one line per turn
            detail: `open turn from ${turn.turnFrom}`,
          });
          return;
        }

        // a range whose cursor failed to land past the cap is held: its retry would recur each
        // tick, and the breaker cannot see it (the ask itself was clean)
        const unlandedKey = asFirstSeenKey({ ...base, turnFrom: range.from });
        const unlandedPrior: InstinctDaemonRangeUnlanded = input.unlanded[
          unlandedKey
        ] ?? { tries: 0, isVerdictIssued: false };
        if (
          unlandedPrior.tries >= INSTINCT_DAEMON_LIMITS.unlandedAsksPerRange
        ) {
          unlanded[unlandedKey] = unlandedPrior;
          events.push({
            ...base,
            event: 'held',
            detail: `${range.from}-, tried ${unlandedPrior.tries} times and its cursor never landed; held until the daemon restarts`,
          });
          return;
        }

        // a range whose verdict is already out is never asked again: the verdict may be said and
        // gone from the outbox, so a re-ask would queue it anew and the seat would hear it twice
        if (unlandedPrior.isVerdictIssued) {
          const relanded = await setInstinctDaemonTurnJudged({
            home: input.home,
            session,
            owner: input.owner,
            role: each.role,
            slug: each.instinct.slug,
            range,
            verdict: null,
            cursorNext,
          }).catch((error: unknown) => {
            unlanded[unlandedKey] = {
              tries: unlandedPrior.tries + 1,
              isVerdictIssued: true,
            };
            throw error;
          });
          if (!relanded.landed) {
            events.push({
              ...base,
              event: 'discarded',
              detail: relanded.reason,
            });
            return;
          }
          events.push({
            ...base,
            event: 'relanded',
            detail: `${range.from}-${range.to}, verdict already out; cursor landed, no ask`,
          });
          return walk(cursorNext, after);
        }

        // each ask is bounded, and its outcome counts against the seat's brain env breaker;
        // a hung brain call faults at the deadline, so it holds the cursor and never the tick
        const verdict = await withDeadline(
          {
            operation: () =>
              ask({
                session,
                role: each.role,
                roleLink: each.roleLink,
                instinct: each.instinct,
                nudge: each.nudge,
                isRecordsOwner: each.isRecordsOwner,
                entries: turn.entries,
                range,
              }),
            timeoutMs: askDeadlineMs,
          },
          {
            asError: ({ timeoutMs }) =>
              new MalfunctionError(
                `instinct ask passed its deadline of ${timeoutMs}ms`,
                { slug: each.instinct.slug, range },
              ),
          },
        ).catch(async (error: unknown) => {
          await setInstinctDaemonBreakerCounted({
            home: input.home,
            brainEnv: session.brainEnv,
            outcome: 'fault',
            tickAt: input.now.toJSON(),
          });
          throw error;
        });
        // only a brain that was asked counts: a prefilter skip proves naught of the login
        if (verdict.isBrainAsked)
          await setInstinctDaemonBreakerCounted({
            home: input.home,
            brainEnv: session.brainEnv,
            outcome: verdict.isBrainFaulted ? 'fault' : 'clean',
            tickAt: input.now.toJSON(),
          });
        // the judge write reports the moment the verdict reaches the outbox, so a cursor write that
        // fails after it is retried alone, never re-asked
        let isVerdictIssued = false; // .note = deliberate mutation: set by the judge write's hook
        const landed = await setInstinctDaemonTurnJudged(
          {
            home: input.home,
            session,
            owner: input.owner,
            role: each.role,
            slug: each.instinct.slug,
            range,
            verdict: verdict.text
              ? { text: verdict.text, nudge: each.nudge }
              : null,
            cursorNext,
          },
          {
            onVerdictIssued: () => {
              isVerdictIssued = true;
            },
          },
        ).catch((error: unknown) => {
          // the ask was paid for and its cursor did not land: count it against the range's cap
          unlanded[unlandedKey] = {
            tries: unlandedPrior.tries + 1,
            isVerdictIssued,
          };
          throw error;
        });
        if (!landed.landed) {
          events.push({
            ...base,
            event: 'discarded',
            detail: landed.reason,
          });
          return;
        }
        events.push({
          ...base,
          event: 'asked',
          detail: `${range.from}-${range.to}, ${turn.chars} chars, ${verdict.text ? 'verdict queued' : 'clean'}${verdict.isBrainFaulted ? ', brain faulted; record facts alone' : ''}`,
        });
        if (verdict.citesOutsideGlob.length > 0)
          events.push({
            ...base,
            event: 'cites-outside',
            detail: `${verdict.citesOutsideGlob.length} cited, unread by the judge: ${verdict.citesOutsideGlob.join(', ')}`,
          });
        return walk(cursorNext, after);
      };

      // a fault in one instinct is an event, never a halt of the tick
      await walk(cursorStart, turns).catch((error: unknown) => {
        events.push({
          sessionKey: session.sessionKey,
          role: each.role,
          slug: each.instinct.slug,
          event: 'fault',
          detail: asInstinctDaemonFaultDetail({ error }),
        });
      });
      return { events, seen, unlanded };
    };

    // a fault anywhere in one instinct, its setup or its walk, is an event, never a halt: a
    // primer that throws must not skip the pour of every peer behind it
    const runOne = (
      each: (typeof instincts)[number],
      index: number,
    ): ReturnType<typeof runOneUnguarded> =>
      runOneUnguarded(each, index).catch((error: unknown) => ({
        events: [
          {
            sessionKey: session.sessionKey,
            role: each.role,
            slug: each.instinct.slug,
            event: 'fault' as const,
            detail: asInstinctDaemonFaultDetail({ error }),
          },
        ],
        seen: {},
        unlanded: {},
      }));

    // the instincts share the judge prefix: the first asks alone and writes it to the cache,
    // then the rest pour and read it there
    const [primer, ...pour] = instincts;
    if (!primer) return { events: [], firstSeen: {}, unlanded: {} };
    const primed = await runOne(primer, 0);
    const poured = await Promise.all(
      pour.map((each, index) => runOne(each, index + 1)),
    );
    return asInstinctDaemonTickPartsMerged({
      parts: [primed, ...poured].map((each) => ({
        events: each.events,
        firstSeen: each.seen,
        unlanded: each.unlanded,
      })),
    });
  };

  // a fault in one session is its own event, never a halt of the tick: a seat whose role link
  // or transcript went away must not take service from every other seat this daemon serves
  const runSessionGuarded = (session: InstinctDaemonSession) =>
    runSession(session).catch((error: unknown) => ({
      events: [
        {
          sessionKey: session.sessionKey,
          role: '*',
          slug: null,
          event: 'fault' as const,
          detail: asInstinctDaemonFaultDetail({ error }),
        },
      ],
      firstSeen: {},
      unlanded: {},
    }));

  // each session's verdicts are handed on the moment its own walk ends; a fault there is an
  // event of that session alone
  const runSessionThenHandOn = async (session: InstinctDaemonSession) => {
    const part = await runSessionGuarded(session);
    if (!context?.onSessionJudged) return part;
    const handed = await context
      .onSessionJudged({ session })
      .then(() => [])
      .catch((error: unknown) => [
        {
          sessionKey: session.sessionKey,
          role: '*',
          slug: null,
          event: 'fault' as const,
          detail: asInstinctDaemonFaultDetail({ error }),
        },
      ]);
    return { ...part, events: [...part.events, ...handed] };
  };
  const perSession = await Promise.all(sessions.map(runSessionThenHandOn));

  // a seat whose repo toggle will not parse is idled, never silently: its log names the tear
  const torn = await getAllInstinctDaemonSessionsOfTornToggles({
    home: input.home,
    version: input.owner.version,
  });
  const tornPart = {
    events: torn.map(({ session, reason }) => ({
      sessionKey: session.sessionKey,
      role: '*',
      slug: null,
      event: 'toggle-torn' as const,
      detail: `${reason}; its instincts are idled until the file is repaired (rhx instinct.of --role <role> get names the fix)`,
    })),
    firstSeen: {},
    unlanded: {},
  };

  return {
    ...asInstinctDaemonTickPartsMerged({ parts: [...perSession, tornPart] }),
    sessions: sessions.length,
  };
};
