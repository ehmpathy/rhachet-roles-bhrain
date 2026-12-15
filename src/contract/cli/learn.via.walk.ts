/**
 * .what = cli entrypoint for the learner learn.via.walk skill
 * .why = a long run narrows to the next row. the walk restores the frame in five stops, one per
 *        turn: daydream past the queue, notice the moment, learn from what happened, zoom out to
 *        the forest, zoom in on one leaf. the Stop hook opens a walk when one is due and serves
 *        each next stop; the prompt hook records the idle gap the due test reads.
 *        isolated on its own cli subpath so a hook call loads minimal modules
 *        (rule.require.isolated-cli-subpath-exports)
 *
 * verbs:
 *   due   → whether a walk is due, and why
 *   open  → findsert a walk
 *   set   → record one stop (one per turn, where the walk hooks are on)
 *   get   → render the open walk, else the latest
 *   close → append a whole walk to the journal, read back
 *   --when hook.onStop → the Stop hook · --when hook.onTalk → the prompt hook
 */
import { ConstraintError } from 'helpful-errors';

import { asLearnClip } from '@src/domain.operations/learn/asLearnClip';
import { asLearnerArgsParsed } from '@src/domain.operations/learn/asLearnerArgsParsed';
import { asLearnerRefusal } from '@src/domain.operations/learn/asLearnerRefusal';
import { asLearnIsoDate } from '@src/domain.operations/learn/asLearnIsoDate';
import { asLearnMinsSince } from '@src/domain.operations/learn/asLearnMinsSince';
import { asLearnPathShown } from '@src/domain.operations/learn/asLearnPathShown';
import { asLearnSectionOutcomeText } from '@src/domain.operations/learn/asLearnSectionOutcomeText';
import { asLearnTreeLines } from '@src/domain.operations/learn/asLearnTreeLines';
import { emitLearnerHeader } from '@src/domain.operations/learn/emitLearnerHeader';
import { emitLearnerHookBlock } from '@src/domain.operations/learn/emitLearnerHookBlock';
import { emitLearnerOwedStepLines } from '@src/domain.operations/learn/emitLearnerOwedStepLines';
import { emitLearnerRefusal } from '@src/domain.operations/learn/emitLearnerRefusal';
import { getOneLearnerHookPayload } from '@src/domain.operations/learn/getOneLearnerHookPayload';
import { getOneLearnerSkillCacheDir } from '@src/domain.operations/learn/getOneLearnerSkillCacheDir';
import { getAllReflectionsLive } from '@src/domain.operations/learn/reflect/getAllReflectionsLive';
import { setLearnSectionOnce } from '@src/domain.operations/learn/setLearnSectionOnce';
import { asWalkAgo } from '@src/domain.operations/learn/walk/asWalkAgo';
import { asWalkId } from '@src/domain.operations/learn/walk/asWalkId';
import { asWalkOverviewLines } from '@src/domain.operations/learn/walk/asWalkOverviewLines';
import { asWalkOwedStep } from '@src/domain.operations/learn/walk/asWalkOwedStep';
import { asWalkPace } from '@src/domain.operations/learn/walk/asWalkPace';
import { asWalkSection } from '@src/domain.operations/learn/walk/asWalkSection';
import { asWalkSectionMarker } from '@src/domain.operations/learn/walk/asWalkSectionMarker';
import { asWalkStateText } from '@src/domain.operations/learn/walk/asWalkStateText';
import { asWalkWeighed } from '@src/domain.operations/learn/walk/asWalkWeighed';
import { daoWalk } from '@src/domain.operations/learn/walk/daoWalk';
import { getAllWalkStopRefusals } from '@src/domain.operations/learn/walk/getAllWalkStopRefusals';
import { getAllWalkStopsAbsent } from '@src/domain.operations/learn/walk/getAllWalkStopsAbsent';
import { getOneWalkDue } from '@src/domain.operations/learn/walk/getOneWalkDue';
import { getOneWalkIdle } from '@src/domain.operations/learn/walk/getOneWalkIdle';
import { getOneWalkOpen } from '@src/domain.operations/learn/walk/getOneWalkOpen';
import { getOneWalkShown } from '@src/domain.operations/learn/walk/getOneWalkShown';
import { getOneWalkStopKeyOwed } from '@src/domain.operations/learn/walk/getOneWalkStopKeyOwed';
import { getOneWalkStopOfTurn } from '@src/domain.operations/learn/walk/getOneWalkStopOfTurn';
import { isWalkTurnSpent } from '@src/domain.operations/learn/walk/isWalkTurnSpent';
import {
  WALK_RULES,
  type WalkStopKey,
} from '@src/domain.operations/learn/walk/WALK_RULES';
import type { Walk } from '@src/domain.operations/learn/walk/Walk';

const SKILL = 'learn.via.walk';

/**
 * .what = the flags the skill reads; each takes a value
 * .why = a flag the skill does not read is refused, so a typo never passes silent
 */
const FLAGS_KNOWN = [
  '--stop',
  '--say',
  '--captured',
  '--file',
  '--when',
] as const;

/**
 * .what = the keys of the five stops, in order
 */
const STOP_KEYS: readonly string[] = WALK_RULES.stops.map((stop) => stop.key);

/**
 * .what = the fix a same-turn refusal names
 * .why = the gate holds only where the walk hooks are on, and only the Stop hook moves the turn
 */
const HINT_TURN =
  'end this turn: the Stop hook opens the next one with the next stop';

/**
 * .what = throw a refusal the caller must fix, exit 2
 * .note = the const carries its own type, so a call narrows the flow as an assertion would
 */
const refuse: (input: {
  reason: string;
  leaves?: string[];
  fix?: string;
}) => never = (input) => {
  throw asLearnerRefusal({
    skill: SKILL,
    reason: input.reason,
    leaves: input.leaves ?? [],
    fix: input.fix ?? null,
  });
};

/**
 * .what = argv parsed into a verb and its flags
 */
const asArgsParsed = (input: { argv: string[] }) =>
  asLearnerArgsParsed({
    argv: input.argv,
    skill: SKILL,
    flagsKnown: FLAGS_KNOWN,
  });

/**
 * .what = minutes from an env var, with a default; a non-number is refused, or in a hook, defaulted
 * .why = a long-run seat may tune the interval and the idle bar, and a typo there must fail loud.
 *        a verb refuses it. a hook cannot: a seat cannot unset an env var inside its own session,
 *        so a refusal there would hold every stop. the hook falls back to the default and says so
 *        on stderr, which the seat's transcript shows
 */
const getMinsOfEnv = (input: {
  name: string;
  fallback: number;
  onBad: 'refuse' | 'fallback';
}): number => {
  const raw = process.env[input.name];
  if (raw === undefined || raw === '') return input.fallback;
  if (/^\d+(\.\d+)?$/.test(raw)) return Number(raw);
  const reason = `${input.name} takes a number of minutes, got '${raw}'`;
  const fix = `set ${input.name} to a number of minutes, or unset it for the default (${input.fallback})`;
  if (input.onBad === 'refuse') return refuse({ reason, fix });
  console.error(
    `${SKILL}: ${reason}; the default (${input.fallback}) is used. ${fix}`,
  );
  return input.fallback;
};

/**
 * .what = the interval between walks and the idle bar, in minutes
 * .why = the due test, the Stop hook, and close each read the same cadence, so the env is read
 *        once per call; a verb refuses a bad value, and a hook falls back to the default
 */
const getWalkCadence = (input: {
  onBad: 'refuse' | 'fallback';
}): { everyMins: number; idleMins: number } => ({
  everyMins: getMinsOfEnv({
    name: 'LEARN_WALK_EVERY_MINS',
    fallback: WALK_RULES.everyMinsDefault,
    onBad: input.onBad,
  }),
  idleMins: getMinsOfEnv({
    name: 'LEARN_WALK_IDLE_MINS',
    fallback: WALK_RULES.idleMinsDefault,
    onBad: input.onBad,
  }),
});

/**
 * .what = the open walk in the cache dir, if any
 */
const getOneWalkOpenOfDir = (input: { dir: string }): Walk | null =>
  getOneWalkOpen({ walks: daoWalk.getAll({ dir: input.dir }) });

/**
 * .what = emit the owed step of a walk, as the last branch of a tree
 */
const emitOwed = (input: { walk: Walk }): void =>
  emitLearnerOwedStepLines({ ...asWalkOwedStep(input)!, prior: [] });

/**
 * .what = run `due`: whether a walk is due, and why. exit 0 either way
 * .why = a seat on crons asks by hand; an open walk outranks the due test, since a second
 *        walk would never open over it
 */
const runDue = (input: { dir: string }): void => {
  const cadence = getWalkCadence({ onBad: 'refuse' });
  // the header reads `(due check)`, never `due`, and its vibe is neutral, so neither reads as the verdict
  emitLearnerHeader({
    vibe: 'the pond reflects',
    command: `${SKILL} (due check)`,
  });
  console.log(
    `   ├─ cadence = every ${asWalkAgo({ mins: cadence.everyMins })} · idle more than ${asWalkAgo({ mins: cadence.idleMins })}`,
  );
  const open = getOneWalkOpenOfDir({ dir: input.dir });
  if (open) {
    console.log(
      `   └─ walk open (${open.id}): owed ${asWalkOwedStep({ walk: open })!.step}. rhx ${SKILL} get`,
    );
    return;
  }
  const { due, why } = getOneWalkDue({
    activity: daoWalk.getOneActivity({ dir: input.dir }),
    walks: daoWalk.getAll({ dir: input.dir }),
    now: Date.now(),
    byHand: true,
    ...cadence,
    isHooksOn: daoWalk.getOneIsOn({ dir: input.dir }),
  });
  if (!due) {
    console.log(`   └─ not due: ${why}`);
    return;
  }
  console.log(`   ├─ why = ${why}`);
  console.log(`   └─ walk due. take it: rhx ${SKILL} open`);
};

/**
 * .what = run `open`: findsert a walk
 * .why = a findsert, so a retried open converges on the one open walk rather than a second
 * .note = a first open also findserts the turn counter at 0, so the walk's openedTurn is a
 *         real turn the Stop hook will move from
 */
const runOpen = (input: { dir: string }): void => {
  const extant = getOneWalkOpenOfDir({ dir: input.dir });
  if (extant) {
    emitLearnerHeader({
      vibe: 'tea first',
      command: `${SKILL} open ${extant.id}`,
    });
    console.log('   ├─ status = already open (findsert)');
    emitOwed({ walk: extant });
    return;
  }
  const at = new Date().toISOString();
  const turnFound = daoWalk.getOneTurn({ dir: input.dir });
  const turn = turnFound ?? 0;
  if (turnFound === null) daoWalk.setTurn({ dir: input.dir, turn });
  const walk: Walk = {
    id: asWalkId({ at, walks: daoWalk.getAll({ dir: input.dir }) }),
    openedAt: at,
    openedTurn: turn,
    lastPromptedAt: at,
    stalls: 0,
    stops: [],
    captured: null,
    closedAt: null,
  };
  daoWalk.set({ dir: input.dir, walk });
  emitLearnerHeader({ vibe: 'tea first', command: `${SKILL} open ${walk.id}` });
  const pace = asWalkPace({
    isHooksOn: daoWalk.getOneIsOn({ dir: input.dir }),
  });
  console.log(`   ├─ ${pace.overview}`);
  asLearnTreeLines({ lines: asWalkOverviewLines(), indent: '   │  ' }).forEach(
    (line) => console.log(line),
  );
  emitOwed({ walk });
};

/**
 * .what = run `set --stop <key>`: record one stop
 * .why = where the walk hooks are on, the Stop hook moves the turn, so one stop per turn holds
 *        each stop to fresh thought. where they are off (a cron seat, a hookless seat) no hook
 *        moves the turn, so the gate would wedge the walk after one stop; it does not apply
 */
const runSet = (input: {
  dir: string;
  flags: Record<string, string>;
}): void => {
  const walk = getOneWalkOpenOfDir({ dir: input.dir });
  if (!walk) refuse({ reason: 'no open walk', fix: `rhx ${SKILL} open` });
  const key = input.flags.stop;
  if (!key) refuse({ reason: `--stop <${STOP_KEYS.join('|')}> is required` });
  if (!STOP_KEYS.includes(key!))
    refuse({ reason: `--stop takes ${STOP_KEYS.join(' | ')}, not '${key}'` });
  if (walk.stops.some((stop) => stop.key === key))
    refuse({
      reason: `stop '${key}' is already recorded; records are append-only`,
      fix: `see what is owed: rhx ${SKILL} get`,
    });
  const keyOwed = getOneWalkStopKeyOwed({ walk });
  if (key !== keyOwed)
    refuse({
      reason: `stop '${key}' is out of order: stops go in order, none skipped. owed: ${keyOwed}`,
      fix: `rhx ${SKILL} set --stop ${keyOwed} --say '<text>'`,
    });
  const turn = daoWalk.getOneTurn({ dir: input.dir }) ?? 0;
  const stopOfTurn = getOneWalkStopOfTurn({ walk, turn });
  const isHooksOn = daoWalk.getOneIsOn({ dir: input.dir });
  if (isWalkTurnSpent({ stopOfTurn, isHooksOn }))
    refuse({
      reason: `stop '${stopOfTurn!.key}' was recorded in this turn (turn ${turn}): one stop per turn, so '${key}' waits for a turn of its own`,
      fix: HINT_TURN,
    });
  const say = (input.flags.say ?? '').trim();
  if (!say) refuse({ reason: '--say is required' });
  // .note = STOP_KEYS holds exactly the WalkStopKey values, and the check above admitted key
  const stopKey = key as WalkStopKey;
  const refusals = getAllWalkStopRefusals({ walk, key: stopKey, say });
  if (refusals.length)
    refuse({
      reason: `stop '${key}' refused, naught recorded (retry it at once)`,
      leaves: refusals,
    });
  const walkNext: Walk = {
    ...walk,
    stalls: 0,
    stops: [
      ...walk.stops,
      { key: stopKey, say, turn, at: new Date().toISOString() },
    ],
  };
  daoWalk.set({ dir: input.dir, walk: walkNext });
  emitLearnerHeader({ vibe: 'noted', command: `${SKILL} set --stop ${key}` });
  console.log(
    `   ├─ recorded = stop ${walkNext.stops.length}/${WALK_RULES.stops.length} (turn ${turn})`,
  );
  const pace = asWalkPace({ isHooksOn });

  // a whole walk owes only its close; asWalkOwedStep names it, as it does for get and open
  if (walkNext.stops.length === WALK_RULES.stops.length) {
    emitOwed({ walk: walkNext });
    return;
  }

  // hooks on: the next stop waits for a turn of its own, and the Stop hook asks it then
  if (isHooksOn) {
    console.log(`   └─ next = ${pace.next}`);
    return;
  }

  // hooks off: the next stop is owed now, so print its question and its call, as open does
  console.log(`   ├─ next = ${pace.next}`);
  emitOwed({ walk: walkNext });
};

/**
 * .what = run `get`: the open walk, else the latest
 * .why = an open walk is the one a seat must resume; with none open, the latest shows what the
 *        last walk captured
 */
const runGet = (input: { dir: string; journal: string }): void => {
  const walk = getOneWalkShown({ walks: daoWalk.getAll({ dir: input.dir }) });
  if (!walk) {
    emitLearnerHeader({ vibe: 'the pond reflects', command: `${SKILL} get` });
    console.log('   └─ walks = none');
    return;
  }
  const owed = asWalkOwedStep({ walk });
  const pace = asWalkPace({
    isHooksOn: daoWalk.getOneIsOn({ dir: input.dir }),
  });
  emitLearnerHeader({
    vibe: 'the pond reflects',
    command: `${SKILL} get ${walk.id}`,
  });
  console.log(`   ├─ state = ${asWalkStateText({ walk })}`);
  walk.stops.forEach((stop) =>
    console.log(
      `   ├─ ${stop.key} (turn ${stop.turn}): ${asLearnClip({ text: stop.say, n: 100 })}`,
    ),
  );
  console.log(`   ├─ journal = ${input.journal}`);
  console.log(
    owed
      ? `   └─ owed = ${owed.step}${pace.owedSuffix}`
      : '   └─ owed = naught',
  );
};

/**
 * .what = run `close`: append a whole walk to the journal, read it back
 * .why = the journal is how a walk outlives the session; the section lands before the record
 *        is marked closed, so a close that faults mid-way can be retried and appends once
 */
const runClose = async (input: {
  dir: string;
  repoRoot: string;
  journal: string;
  flags: Record<string, string>;
}): Promise<void> => {
  const walk = getOneWalkOpenOfDir({ dir: input.dir });
  if (!walk) refuse({ reason: 'no open walk to close' });
  const absent = getAllWalkStopsAbsent({ walk });
  if (absent.length)
    refuse({
      reason: `the walk is incomplete: ${absent.join(', ')} owed. a walk closes whole`,
    });

  // append the section once, read back
  const target = input.flags.file ?? input.journal;
  const closedAt = new Date().toISOString();
  const captured = input.flags.captured?.trim() || null;
  const { outcome } = await setLearnSectionOnce({
    skill: SKILL,
    target,
    repoRoot: input.repoRoot,
    marker: asWalkSectionMarker({ walk }),
    section: asWalkSection({
      walk,
      closedOn: asLearnIsoDate({ iso: closedAt }),
      captured,
    }),
  });
  daoWalk.set({ dir: input.dir, walk: { ...walk, captured, closedAt } });

  // report, and name how to capture each act
  // the walk is already closed here, so a bad env value only defaults the hint, never undoes it
  const { everyMins } = getWalkCadence({ onBad: 'fallback' });
  emitLearnerHeader({ vibe: 'so it is', command: `${SKILL} close ${walk.id}` });
  console.log('   ├─ status = closed');
  console.log(
    `   ├─ journal = ${target} (${asLearnSectionOutcomeText({ outcome })})`,
  );
  if (!input.flags.file)
    console.log(
      `   ├─ bound = the default journal is gitignored: it stays in this tree. pass --file <tracked md> to keep a walk in git`,
    );
  console.log(
    `   ├─ next walk = in ${asWalkAgo({ mins: everyMins })}, after an idle wake`,
  );
  console.log(`   └─ ${WALK_RULES.capture[0]}`);
  asLearnTreeLines({
    lines: WALK_RULES.capture.slice(1).map((line) => line.trim()),
    indent: '      ',
  }).forEach((line) => console.log(line));
};

/**
 * .what = run the prompt hook: record the turn's start and the idle gap before it
 * .why = prints naught on stdout, since a prompt hook's stdout enters the context
 */
const runHookOnTalk = (input: { dir: string }): void => {
  if (!getOneLearnerHookPayload({ event: 'UserPromptSubmit' })) {
    console.error(
      `${SKILL} --when hook.onTalk: no hook payload on stdin; naught moved`,
    );
    return;
  }
  const now = Date.now();
  const nowIso = new Date(now).toISOString();
  const activity = daoWalk.getOneActivity({ dir: input.dir });
  daoWalk.setActivity({
    dir: input.dir,
    activity: {
      ...activity,
      firstSeenAt: activity.firstSeenAt ?? nowIso,
      promptAt: nowIso,
      idleBeforeMins: activity.lastStopAt
        ? asLearnMinsSince({ iso: activity.lastStopAt, now })
        : null,
    },
  });
};

/**
 * .what = run the Stop hook: record the turn's end; open a walk when due; serve each next stop
 * .why = the hook is the turn's edge. a walk that gets no record for stallsMax stops is told, on
 *        that last hold, that the next stop passes; past the cap the stop passes silent, so it
 *        never traps the seat. it re-arms after a full interval and a fresh idle wake
 */
const runHookOnStop = (input: { dir: string; cwd: string }): void => {
  if (!getOneLearnerHookPayload({ event: 'Stop' })) {
    console.error(
      `${SKILL} --when hook.onStop: no hook payload on stdin; naught moved`,
    );
    return;
  }
  const cadence = getWalkCadence({ onBad: 'fallback' });
  const now = Date.now();
  const nowIso = new Date(now).toISOString();

  // record the Stop first, so the idle baseline stays true whatever follows
  const activityBefore = daoWalk.getOneActivity({ dir: input.dir });
  const idleOfHook = getOneWalkIdle({
    activity: activityBefore,
    now,
    byHand: false,
  });
  daoWalk.setActivity({
    dir: input.dir,
    activity: {
      ...activityBefore,
      firstSeenAt: activityBefore.firstSeenAt ?? nowIso,
      lastStopAt: nowIso,
    },
  });

  // a live reflection outranks a walk: its own Stop hook serves its questions. a lifted one is
  // dormant, so it never holds the walk
  if (getAllReflectionsLive({ cwd: input.cwd }).reflections.length) return;

  const lift = `(this block lifts after ${WALK_RULES.stallsMax} stops with no record, so a walk never traps the seat.)`;
  const turn = daoWalk.getOneTurn({ dir: input.dir }) ?? 0;
  const walkOpen = getOneWalkOpenOfDir({ dir: input.dir });

  // no walk open: open one when due
  if (!walkOpen) {
    const { due, why } = getOneWalkDue({
      activity: activityBefore,
      walks: daoWalk.getAll({ dir: input.dir }),
      now,
      byHand: false,
      ...cadence,
      isHooksOn: true, // the Stop hook runs only where the hooks are on
    });
    if (!due) return;
    const walk: Walk = {
      id: asWalkId({ at: nowIso, walks: daoWalk.getAll({ dir: input.dir }) }),
      openedAt: nowIso,
      openedTurn: turn,
      lastPromptedAt: nowIso,
      stalls: 1,
      stops: [],
      captured: null,
      closedAt: null,
    };
    daoWalk.set({ dir: input.dir, walk });
    daoWalk.setTurn({ dir: input.dir, turn: turn + 1 });
    const owed = asWalkOwedStep({ walk })!;
    // the why already wraps its idle source in parentheses, so it rides after a colon, unwrapped
    emitLearnerHookBlock({
      lines: [
        `${SKILL}: a walk is due: ${why}. take it now: ${WALK_RULES.stops.length} stops, one per turn, each with fresh thought.`,
        ...asWalkOverviewLines(),
        `owed: ${owed.step}`,
        owed.question,
        `record it: ${owed.cmd}`,
        ...WALK_RULES.capture,
        lift,
      ],
    });
    return;
  }

  // a walk open: weigh its stalls for this turn, re-armed when due, else lifted past the cap
  const walk = asWalkWeighed({
    walk: walkOpen,
    turn,
    nowIso,
    minsSincePrompted: asLearnMinsSince({ iso: walkOpen.lastPromptedAt, now }),
    idleMins: idleOfHook?.mins ?? null,
    cadence,
  });
  daoWalk.setTurn({ dir: input.dir, turn: turn + 1 });
  daoWalk.set({ dir: input.dir, walk });
  // the lift: past the cap the stop passes silent; the last hold already said so on its block
  if (walk.stalls > WALK_RULES.stallsMax) return;
  const owed = asWalkOwedStep({ walk })!;
  const isLastHold = walk.stalls === WALK_RULES.stallsMax;
  // a close is no stop: once the five are in, the hold names the close on its own terms
  const isCloseOwed = walk.stops.length === WALK_RULES.stops.length;
  emitLearnerHookBlock({
    lines: [
      isCloseOwed
        ? `${SKILL} ${walk.id}: the ${WALK_RULES.stops.length} stops are in; close is owed.`
        : `${SKILL} ${walk.id}: ${owed.step} is owed, in a turn of its own. one stop per turn; give this one fresh thought.`,
      owed.question,
      `${isCloseOwed ? 'run it' : 'record it'}: ${owed.cmd}`,
      isLastHold
        ? `(this is the last hold: with no record, the next stop passes and walk ${walk.id} waits until its next re-arm. resume: rhx ${SKILL} get)`
        : lift,
    ],
  });
};

/**
 * .what = emit the --help usage to stdout
 * .why = every user-faced op explains itself on demand (rule.require.help-on-demand)
 */
const emitHelp = (): void => {
  emitLearnerHeader({ vibe: 'stillness, then the forest', command: SKILL });
  [
    `   ├─ what = a zoom-out walk for a long-run seat: ${WALK_RULES.stops.length} stops in order, every ${asWalkAgo({ mins: WALK_RULES.everyMinsDefault })} once the seat sat idle`,
    '   ├─ usage',
    `   │  ├─ rhx ${SKILL} due      # exit 0 always; prints \`walk due\` when one is owed`,
    `   │  ├─ rhx ${SKILL} open     # findsert a walk`,
    `   │  ├─ rhx ${SKILL} set --stop <${STOP_KEYS.join('|')}> --say '<text>'`,
    `   │  ├─ rhx ${SKILL} get      # the open walk, else the latest`,
    `   │  ├─ rhx ${SKILL} close [--captured '<what you captured>'] [--file <journal md>]`,
    `   │  └─ rhx ${SKILL} --when hook.onStop | hook.onTalk    # the hooks, declared by the learner role`,
    '   ├─ the stops',
    ...asLearnTreeLines({
      lines: WALK_RULES.stops.map(
        (stop, index) => `${index + 1}. ${stop.question}`,
      ),
      indent: '   │  ',
    }),
    '   ├─ the hooks: off by default, per tree',
    '   │  ├─ rhx learn.via.walk.hook set on    # turn them on in this tree',
    '   │  └─ off, each hook exits in bash before node: one file test per stop and per prompt',
    '   ├─ when a walk is due:',
    `   │  ├─ the last walk closed ${WALK_RULES.everyMinsDefault}+ minutes ago (LEARN_WALK_EVERY_MINS=${WALK_RULES.everyMinsDefault}); with no walk yet, the first activity seen is the baseline`,
    `   │  └─ the seat woke from more than ${WALK_RULES.idleMinsDefault} minutes idle (LEARN_WALK_IDLE_MINS=${WALK_RULES.idleMinsDefault})`,
    '   ├─ the idle signal:',
    '   │  ├─ idle is read at the turn edge: the gap from the last Stop to the next prompt',
    '   │  └─ the prompt hook records it; the Stop hook trusts only that record, never a guess',
    '   ├─ the turn, and one stop per turn:',
    '   │  ├─ with the hooks on, only the Stop hook moves the turn, and set refuses a second stop in one turn',
    '   │  ├─ with the hooks off, no hook moves the turn, so set takes each stop in order with no turn gate',
    `   │  └─ after ${WALK_RULES.stallsMax} stops with no record the block lifts (the last hold says so); it re-arms after a full interval and an idle wake`,
    '   ├─ set refuses (exit 2) when',
    '   │  ├─ no walk is open, the stop is unknown, already recorded, out of order, or (hooks on) one is already made this turn',
    `   │  ├─ --say is under ${WALK_RULES.sayCharsMin} chars or ${WALK_RULES.sayWordsMin} words, or repeats an earlier stop`,
    `   │  └─ a learn item has no \`prevent:\` or \`protect:\` tag, or is under ${WALK_RULES.itemCharsMin} chars after it`,
    `   ├─ close = refuses unless all ${WALK_RULES.stops.length} stops are recorded; appends the section once, reads it back, names how to capture each act`,
    '   ├─ an open learn.via.reflect reflection outranks a walk: the walk hook stays silent till it closes',
    `   ├─ session crons: a seat on crons turns the hooks on, then runs \`rhx learn.via.walk due\` every ${asWalkAgo({ mins: WALK_RULES.everyMinsDefault })} and walks on \`walk due\`; due reads the activity only the hooks record`,
    '   ├─ a walk by hand: with the hooks off, `open` then each `set` in order works in one turn, no due check needed',
    '   ├─ state = .agent/.cache/repo=bhrain/role=learner/skill=learn.via.walk/ (journal.md beside it)',
    '   ├─ bound = one seat per tree: state is keyed on the tree, so two seats in one tree share each walk; the default journal is gitignored, so pass --file to keep a walk in git',
    '   └─ exit = 0 done · 1 malfunction · 2 refused, with its fix',
  ].forEach((line) => console.log(line));
};

/**
 * .what = cli entrypoint for the learn.via.walk skill
 *
 * exits 0 on success, a no-op, or --help · 2 on a refusal the caller must fix
 */
export const learnViaWalk = async (): Promise<void> => {
  const cwd = process.cwd();
  try {
    const args = asArgsParsed({ argv: process.argv });
    if (args.isHelp) return emitHelp();
    const { repoRoot, dir } = getOneLearnerSkillCacheDir({ cwd, skill: SKILL });
    const journal = asLearnPathShown({ repoRoot, dir, name: 'journal.md' });

    // the hooks: a no-op while the walk is off in this tree
    if (args.flags.when !== undefined) {
      if (args.verb)
        refuse({ reason: `--when takes no verb, got '${args.verb}'` });
      if (
        args.flags.when !== 'hook.onStop' &&
        args.flags.when !== 'hook.onTalk'
      )
        refuse({
          reason: `--when takes hook.onStop | hook.onTalk, not '${args.flags.when}'`,
        });
      if (!daoWalk.getOneIsOn({ dir })) return;
      if (args.flags.when === 'hook.onTalk') return runHookOnTalk({ dir });
      return runHookOnStop({ dir, cwd });
    }

    // the verbs
    if (!args.verb)
      refuse({
        reason: 'a verb is required: due | open | set | get | close',
        fix: `rhx ${SKILL} --help`,
      });
    if (args.verb === 'due') return runDue({ dir });
    if (args.verb === 'open') return runOpen({ dir });
    if (args.verb === 'set') return runSet({ dir, flags: args.flags });
    if (args.verb === 'get') return runGet({ dir, journal });
    if (args.verb === 'close')
      return await runClose({ dir, repoRoot, journal, flags: args.flags });
    refuse({
      reason: `unknown verb '${args.verb}': due | open | set | get | close`,
      fix: `rhx ${SKILL} --help`,
    });
  } catch (error) {
    if (!(error instanceof ConstraintError)) throw error;
    emitLearnerRefusal({ skill: SKILL, error });
    process.exitCode = 2; // not process.exit, so a piped stderr drains whole
  }
};
