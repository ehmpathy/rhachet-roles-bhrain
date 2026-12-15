/**
 * .what = cli entrypoint for the learner learn.via.reflect skill
 * .why = a reflection drives itself: after each accepted `set`, the verb prints the next
 *        question with the prior answer in view, and the seat answers it at once. depth comes
 *        from the answers, not a clock: a depth must share a cause word with the one before it,
 *        or it is refused as sideways. no turn gate, so a seat with no hook, or a subagent, can
 *        finish one; where the Stop hook fires, it hands the next question and counts stalls.
 *        isolated on its own cli subpath so a hook call loads minimal modules
 *        (rule.require.isolated-cli-subpath-exports)
 *
 * verbs:
 *   open  → findsert a reflection on one correction
 *   set   → record one depth, or one wide fix, in the current turn
 *   get   → render one reflection whole, or list every reflection
 *   close → append a whole reflection to its reflection md, read back
 *   del   → drop one reflection, opened by mistake or abandoned
 *   --when hook.onStop → the Stop hook: move the turn, block the stop with the next question
 */
import { ConstraintError } from 'helpful-errors';

import { asLearnerArgsParsed } from '@src/domain.operations/learn/asLearnerArgsParsed';
import { asLearnerRefusal } from '@src/domain.operations/learn/asLearnerRefusal';
import { asLearnIsoDate } from '@src/domain.operations/learn/asLearnIsoDate';
import { asLearnSectionOutcomeText } from '@src/domain.operations/learn/asLearnSectionOutcomeText';
import { asLearnTreeLines } from '@src/domain.operations/learn/asLearnTreeLines';
import { emitLearnerHeader } from '@src/domain.operations/learn/emitLearnerHeader';
import { emitLearnerHookBlock } from '@src/domain.operations/learn/emitLearnerHookBlock';
import { emitLearnerOwedStepLines } from '@src/domain.operations/learn/emitLearnerOwedStepLines';
import { emitLearnerRefusal } from '@src/domain.operations/learn/emitLearnerRefusal';
import { getOneLearnerHookPayload } from '@src/domain.operations/learn/getOneLearnerHookPayload';
import { getOneLearnerSkillCacheDir } from '@src/domain.operations/learn/getOneLearnerSkillCacheDir';
import { getOneLearnTargetRefusal } from '@src/domain.operations/learn/getOneLearnTargetRefusal';
import { asReflectionOwedNudge } from '@src/domain.operations/learn/reflect/asReflectionOwedNudge';
import { asReflectionOwedStep } from '@src/domain.operations/learn/reflect/asReflectionOwedStep';
import { asReflectionRow } from '@src/domain.operations/learn/reflect/asReflectionRow';
import { asReflectionSection } from '@src/domain.operations/learn/reflect/asReflectionSection';
import { asReflectionSectionMarker } from '@src/domain.operations/learn/reflect/asReflectionSectionMarker';
import { asReflectionSolidCount } from '@src/domain.operations/learn/reflect/asReflectionSolidCount';
import { asReflectionStateText } from '@src/domain.operations/learn/reflect/asReflectionStateText';
import { asReflectionsWeighed } from '@src/domain.operations/learn/reflect/asReflectionsWeighed';
import { daoReflection } from '@src/domain.operations/learn/reflect/daoReflection';
import { getAllReflectAnswerRefusals } from '@src/domain.operations/learn/reflect/getAllReflectAnswerRefusals';
import { getAllReflectFixRefusals } from '@src/domain.operations/learn/reflect/getAllReflectFixRefusals';
import { getAllReflectionStepsOwedBeforeClose } from '@src/domain.operations/learn/reflect/getAllReflectionStepsOwedBeforeClose';
import { getAllReflectionsLive } from '@src/domain.operations/learn/reflect/getAllReflectionsLive';
import { isReflectionDepthSkipped } from '@src/domain.operations/learn/reflect/isReflectionDepthSkipped';
import { isReflectionLive } from '@src/domain.operations/learn/reflect/isReflectionLive';
import { isReflectionWhole } from '@src/domain.operations/learn/reflect/isReflectionWhole';
import { isReflectionWideSkipped } from '@src/domain.operations/learn/reflect/isReflectionWideSkipped';
import { REFLECT_RULES } from '@src/domain.operations/learn/reflect/REFLECT_RULES';
import type { Reflection } from '@src/domain.operations/learn/reflect/Reflection';
import {
  LEARN_TARGET_FIX,
  setLearnSectionOnce,
} from '@src/domain.operations/learn/setLearnSectionOnce';

import * as path from 'node:path';

const SKILL = 'learn.via.reflect';

/**
 * .what = the one text for a reflection with no file yet, shown by open and by get
 * .why = one state, one label: a seat that reads it at open and again at get sees the same words
 */
const FILE_NONE_YET = 'none yet: close owes --file <reflection md>';

/**
 * .what = the flags the skill reads; each takes a value
 * .why = a flag the skill does not read is refused, so a typo never passes silent
 */
const FLAGS_KNOWN = [
  '--slug',
  '--about',
  '--file',
  '--depth',
  '--why',
  '--skepticized',
  '--wide',
  '--fix',
  '--kind',
  '--owner',
  '--when',
] as const;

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
 * .what = a slug, checked for shape
 */
const asSlug = (input: { slug: string | undefined }): string => {
  if (!input.slug)
    return refuse({
      reason: '--slug <class> is required',
      fix: `rhx ${SKILL} --help`,
    });
  if (!/^[a-z0-9][a-z0-9._-]*$/.test(input.slug))
    refuse({
      reason: `--slug '${input.slug}' must be lowercase letters, digits, '.', '_' or '-', and start with a letter or digit`,
    });
  return input.slug;
};

/**
 * .what = an integer flag, checked against 1..max
 */
const asOrdinal = (input: {
  flag: string;
  raw: string;
  max: number;
}): number => {
  if (!/^\d+$/.test(input.raw))
    refuse({ reason: `${input.flag} takes an integer 1..${input.max}` });
  const n = Number(input.raw);
  if (n < 1 || n > input.max)
    refuse({
      reason: `${input.flag} takes an integer 1..${input.max}, not ${n}`,
    });
  return n;
};

/**
 * .what = emit the owed step of a reflection, as the last branch of a tree
 */
const emitOwed = (input: { reflection: Reflection }): void =>
  emitLearnerOwedStepLines(asReflectionOwedStep(input)!);

/**
 * .what = run `open`: findsert a reflection
 * .why = a findsert, so a retried open names the step owed and writes naught; a closed slug
 *        refuses, since a new class of correction owes a new slug
 * .note = a first open also findserts the turn counter at 0, so the reflection's openedTurn is
 *         a real turn the Stop hook will move from
 */
const runOpen = (input: {
  dir: string;
  repoRoot: string;
  flags: Record<string, string>;
}): void => {
  const slug = asSlug({ slug: input.flags.slug });
  const extant = daoReflection.getOne({ dir: input.dir, slug });
  if (extant?.closedAt)
    refuse({
      reason: `reflection '${slug}' is closed (${asLearnIsoDate({ iso: extant.closedAt })}). a new class owes a new slug`,
      fix: `a correction that returns is a new class: rhx ${SKILL} open --slug ${slug}-again --about '<the correction, one line>'`,
    });

  // a second open is a findsert: it names the step owed and writes naught
  if (extant) {
    emitLearnerHeader({
      vibe: 'roots run deep',
      command: `${SKILL} open ${slug}`,
    });
    console.log('   ├─ status = already open (findsert)');
    console.log(
      `   ├─ state = ${asReflectionStateText({ reflection: extant })}`,
    );
    emitOwed({ reflection: extant });
    return;
  }

  // a new open needs the correction, on one line
  const about = (input.flags.about ?? '').trim();
  if (about.length < 10)
    refuse({
      reason: "--about '<the correction, one line>' is required (10+ chars)",
    });
  if (about.includes('\n')) refuse({ reason: '--about is one line' });

  // a --file target is checked now, the same way close will, so a bad path refuses before the
  // seat records fourteen answers
  const file = input.flags.file ?? null;
  const target = file
    ? getOneLearnTargetRefusal({ target: file, repoRoot: input.repoRoot })
    : null;
  if (target?.refusal)
    refuse({
      reason: `--file '${file}' ${target.refusal}`,
      fix: LEARN_TARGET_FIX,
    });
  const turnFound = daoReflection.getOneTurn({ dir: input.dir });
  const turn = turnFound ?? 0;
  if (turnFound === null) daoReflection.setTurn({ dir: input.dir, turn });
  const reflection: Reflection = {
    slug,
    about,
    file,
    openedAt: new Date().toISOString(),
    openedTurn: turn,
    stalls: 0,
    depths: [],
    wides: [],
    closedAt: null,
  };
  daoReflection.set({ dir: input.dir, reflection });
  emitLearnerHeader({
    vibe: 'stillness, then depth',
    command: `${SKILL} open ${slug}`,
  });
  console.log(`   ├─ about = ${about}`);
  console.log(`   ├─ file = ${file ?? FILE_NONE_YET}`);
  console.log(
    '   ├─ loop = it drives itself: each set prints the next question; answer it at once, each depth one cause above the one before',
  );
  emitOwed({ reflection });
};

/**
 * .what = run `set --depth N`: record one depth, then print the next question
 * .why = depths go in order and append-only, each one cause above the last; the next question
 *        prints at once so the loop drives itself
 */
const runSetDepth = (input: {
  dir: string;
  reflection: Reflection;
  turn: number;
  flags: Record<string, string>;
}): void => {
  const { reflection } = input;
  const n = asOrdinal({
    flag: '--depth',
    raw: input.flags.depth!,
    max: REFLECT_RULES.depths,
  });
  if (reflection.depths.some((depth) => depth.n === n))
    refuse({
      reason: `depth ${n} is already recorded; records are append-only`,
      fix: `see what is owed: rhx ${SKILL} get --slug ${reflection.slug}`,
    });
  if (isReflectionDepthSkipped({ reflection, n }))
    refuse({
      reason: `depth ${n} refused: depth ${n - 1} is absent, and depths go in order, none skipped. owed: depth ${reflection.depths.length + 1}`,
      fix: asReflectionOwedStep({ reflection })!.cmd,
    });
  const why = (input.flags.why ?? '').trim();
  const skepticized = (input.flags.skepticized ?? '').trim();
  if (!why) refuse({ reason: '--why is required' });
  if (!skepticized)
    refuse({
      reason:
        '--skepticized is required: the strongest case that the why is wrong, then the revision',
    });
  const refusals = getAllReflectAnswerRefusals({
    reflection,
    n,
    why,
    skepticized,
  });
  if (refusals.length)
    refuse({
      reason: `depth ${n} refused, naught recorded (retry it at once)`,
      leaves: refusals,
    });
  const reflectionNext: Reflection = {
    ...reflection,
    stalls: 0,
    depths: [
      ...reflection.depths,
      { n, why, skepticized, turn: input.turn, at: new Date().toISOString() },
    ],
  };
  daoReflection.set({ dir: input.dir, reflection: reflectionNext });
  emitLearnerHeader({ vibe: 'noted', command: `${SKILL} set --depth ${n}` });
  console.log(`   ├─ recorded = depth ${n}/${REFLECT_RULES.depths}`);
  emitOwed({ reflection: reflectionNext });
};

/**
 * .what = run `set --wide K`: record one wide fix, then print the next step
 * .why = wides come only after the seventh depth, since a fix aims at the root cause; each
 *        names its kind and owner, so the solid floor is checked as each lands
 */
const runSetWide = (input: {
  dir: string;
  reflection: Reflection;
  turn: number;
  flags: Record<string, string>;
}): void => {
  const { reflection } = input;
  const k = asOrdinal({
    flag: '--wide',
    raw: input.flags.wide!,
    max: REFLECT_RULES.wides,
  });
  if (reflection.depths.length < REFLECT_RULES.depths)
    refuse({
      reason: `wide comes after depth ${REFLECT_RULES.depths}; depth ${reflection.depths.length + 1} is owed`,
      fix: `see what is owed: rhx ${SKILL} get --slug ${reflection.slug}`,
    });
  if (reflection.wides.some((wide) => wide.k === k))
    refuse({
      reason: `wide ${k} is already recorded; records are append-only`,
      fix: `see what is owed: rhx ${SKILL} get --slug ${reflection.slug}`,
    });
  if (isReflectionWideSkipped({ reflection, k }))
    refuse({
      reason: `wide ${k} refused: wide ${k - 1} is absent, and wides go in order, none skipped. owed: wide ${reflection.wides.length + 1}`,
      fix: asReflectionOwedStep({ reflection })!.cmd,
    });
  const fix = (input.flags.fix ?? '').trim();
  if (!fix) refuse({ reason: '--fix is required' });
  const kind = input.flags.kind ?? null;
  const owner = input.flags.owner ?? '';
  const refusals = getAllReflectFixRefusals({
    reflection,
    k,
    fix,
    kind,
    owner,
  });
  if (refusals.length)
    refuse({
      reason: `wide ${k} refused, naught recorded (retry it at once)`,
      leaves: refusals,
    });
  const reflectionNext: Reflection = {
    ...reflection,
    stalls: 0,
    wides: [
      ...reflection.wides,
      {
        k,
        fix,
        // .note = getAllReflectFixRefusals refuses every kind but these two, so the value is one
        kind: kind as 'solid' | 'fluid',
        owner: owner.trim(),
        turn: input.turn,
        at: new Date().toISOString(),
      },
    ],
  };
  daoReflection.set({ dir: input.dir, reflection: reflectionNext });
  emitLearnerHeader({ vibe: 'noted', command: `${SKILL} set --wide ${k}` });
  console.log(
    k === REFLECT_RULES.wides
      ? `   ├─ recorded = wide ${k}/${REFLECT_RULES.wides}, ${kind} · whole (solid ${asReflectionSolidCount({ reflection: reflectionNext })}/${REFLECT_RULES.wides})`
      : `   ├─ recorded = wide ${k}/${REFLECT_RULES.wides}, ${kind}`,
  );
  emitOwed({ reflection: reflectionNext });
};

/**
 * .what = run `set`: pick the record kind, then record
 * .why = one record per call, so a depth and a wide never land together and each refusal
 *        names one record
 */
const runSet = (input: {
  dir: string;
  flags: Record<string, string>;
}): void => {
  const slug = asSlug({ slug: input.flags.slug });
  const reflection = daoReflection.getOne({ dir: input.dir, slug });
  if (!reflection)
    refuse({
      reason: `no open reflection '${slug}'. open it first`,
      fix: `rhx ${SKILL} open --slug ${slug} --about '<the correction>'`,
    });
  if (reflection.closedAt)
    refuse({
      reason: `reflection '${slug}' is closed`,
      fix: `a correction that returns is a new class: rhx ${SKILL} open --slug ${slug}-again --about '<the correction, one line>'`,
    });
  const hasDepth = input.flags.depth !== undefined;
  const hasWide = input.flags.wide !== undefined;
  if (hasDepth && hasWide)
    refuse({ reason: '--depth and --wide are separate records: one per call' });
  if (!hasDepth && !hasWide)
    refuse({
      reason:
        'set takes --depth N (with --why, --skepticized) or --wide K (with --fix, --kind, --owner)',
    });

  // the turn is a label only: the Stop hook reads it to count stalls; it gates no record
  const turn = daoReflection.getOneTurn({ dir: input.dir }) ?? 0;

  if (hasDepth) {
    runSetDepth({ dir: input.dir, reflection, turn, flags: input.flags });
    return;
  }
  runSetWide({ dir: input.dir, reflection, turn, flags: input.flags });
};

/**
 * .what = run `get`: one reflection whole, or a list of every reflection
 * .why = a slug resumes one reflection with every answer in view; no slug shows which owe what
 */
const runGet = (input: {
  dir: string;
  flags: Record<string, string>;
}): void => {
  // one reflection, whole
  if (input.flags.slug !== undefined) {
    const slug = asSlug({ slug: input.flags.slug });
    const reflection = daoReflection.getOne({ dir: input.dir, slug });
    if (!reflection)
      refuse({
        reason: `no reflection '${slug}'`,
        fix: `list them: rhx ${SKILL} get`,
      });
    const owed = asReflectionOwedStep({ reflection });
    emitLearnerHeader({
      vibe: 'the pond reflects',
      command: `${SKILL} get ${slug}`,
    });
    console.log(`   ├─ about = ${reflection.about}`);
    console.log(`   ├─ file = ${reflection.file ?? FILE_NONE_YET}`);
    console.log(`   ├─ state = ${asReflectionStateText({ reflection })}`);
    console.log(
      reflection.depths.length ? '   ├─ deep' : '   ├─ deep = none yet',
    );
    reflection.depths.forEach((depth, index) => {
      const isLast = index === reflection.depths.length - 1;
      console.log(
        `   │  ${isLast ? '└─' : '├─'} ${depth.n} (turn ${depth.turn})`,
      );
      console.log(`   │  ${isLast ? '  ' : '│ '} ├─ why: ${depth.why}`);
      console.log(
        `   │  ${isLast ? '  ' : '│ '} └─ skepticized: ${depth.skepticized}`,
      );
    });
    console.log(
      reflection.wides.length ? '   ├─ wide' : '   ├─ wide = none yet',
    );
    reflection.wides.forEach((wide, index) => {
      const isLast = index === reflection.wides.length - 1;
      console.log(
        `   │  ${isLast ? '└─' : '├─'} ${wide.k} · ${wide.kind} · owner: ${wide.owner} (turn ${wide.turn})`,
      );
      console.log(`   │  ${isLast ? '  ' : '│ '} └─ fix: ${wide.fix}`);
    });
    console.log(owed ? `   └─ owed = ${owed.step}` : '   └─ owed = naught');
    return;
  }

  // every reflection, one line each
  const reflections = daoReflection.getAll({ dir: input.dir });
  // the header echoes the call as typed; the turn counter is state, so it rides as a leaf
  emitLearnerHeader({ vibe: 'the pond reflects', command: `${SKILL} get` });
  console.log(
    `   ├─ turn = ${daoReflection.getOneTurn({ dir: input.dir }) ?? 0}`,
  );
  if (!reflections.length) {
    console.log('   └─ reflections = none');
    return;
  }
  const rows = reflections.map((reflection) => asReflectionRow({ reflection }));
  asLearnTreeLines({ lines: rows, indent: '   ' }).forEach((line) =>
    console.log(line),
  );
};

/**
 * .what = run `close`: append a whole reflection to its md, read it back
 * .why = the lesson outlives the session only once it lands in a file; the section lands before
 *        the record is marked closed, so a close that faults mid-way can be retried and appends once
 */
const runClose = async (input: {
  dir: string;
  repoRoot: string;
  flags: Record<string, string>;
}): Promise<void> => {
  const slug = asSlug({ slug: input.flags.slug });
  const reflection = daoReflection.getOne({ dir: input.dir, slug });
  if (!reflection)
    return refuse({
      reason: `no reflection '${slug}'`,
      fix: `list them: rhx ${SKILL} get`,
    });
  if (reflection.closedAt)
    refuse({
      reason: `reflection '${slug}' is already closed (${asLearnIsoDate({ iso: reflection.closedAt })})`,
      fix: `its section already landed. a correction that returns is a new class: rhx ${SKILL} open --slug ${slug}-again`,
    });
  if (!isReflectionWhole({ reflection }))
    refuse({
      reason: `reflection '${slug}' is incomplete: ${getAllReflectionStepsOwedBeforeClose({ reflection }).join(', ')} owed. a reflection closes whole`,
      fix: `see the next owed step: rhx ${SKILL} get --slug ${slug}`,
    });
  const target = input.flags.file ?? reflection.file;
  if (!target)
    return refuse({
      reason: 'no reflection file',
      fix: "pass --file '<reflection md>' (here, or at open)",
    });

  // append the section once, read back
  const closedAt = new Date().toISOString();
  const { outcome } = await setLearnSectionOnce({
    skill: SKILL,
    target,
    repoRoot: input.repoRoot,
    marker: asReflectionSectionMarker({ reflection }),
    section: asReflectionSection({
      reflection,
      closedOn: asLearnIsoDate({ iso: closedAt }),
    }),
  });
  daoReflection.set({
    dir: input.dir,
    reflection: { ...reflection, file: target, closedAt },
  });
  emitLearnerHeader({ vibe: 'so it is', command: `${SKILL} close ${slug}` });
  console.log('   ├─ status = closed');
  console.log(
    `   ├─ file = ${target} (${asLearnSectionOutcomeText({ outcome })})`,
  );
  console.log(
    '   └─ next = land each fix with its owner: a solid fix as the hook, check, or timer it names; a fluid fix as a brief in the role that reads it',
  );
};

/**
 * .what = run `del`: drop one reflection, its record and its marker
 * .why = the exit for a reflection opened by mistake, under a typo'd slug, or abandoned; close
 *        refuses all but a whole one. a closed reflection's section stays in its md, so del
 *        drops only the cache record. an absent slug is refused, so a typo is caught loud
 */
const runDel = (input: {
  dir: string;
  flags: Record<string, string>;
}): void => {
  const slug = asSlug({ slug: input.flags.slug });
  // read by existence, so a corrupt record can be dropped too
  const reflection = daoReflection.getOneOrUnreadable({ dir: input.dir, slug });
  if (!reflection)
    refuse({
      reason: `no reflection '${slug}'`,
      fix: `rhx ${SKILL} get`,
    });
  daoReflection.del({ dir: input.dir, slug });
  emitLearnerHeader({
    vibe: 'as leaves fall',
    command: `${SKILL} del ${slug}`,
  });
  console.log(
    `   ├─ was = ${reflection === 'unreadable' ? 'unreadable (a corrupt record)' : asReflectionStateText({ reflection })}`,
  );
  console.log('   └─ status = dropped (record and marker removed)');
};

/**
 * .what = run the Stop hook: move the turn, then block the stop with the head reflection's next question
 * .why = the hook is the turn's edge. only the head of the queue (oldest open) is asked, so only
 *        the head is weighed: a peer's stalls never tick on a question the seat never saw. a head
 *        that gets no record for stallsMax stops is told, on that last hold, that the next stop
 *        passes; that stop lifts it, silent, and it sleeps (dormant) until its next set
 */
const runHookOnStop = (input: { dir: string; cwd: string }): void => {
  if (!getOneLearnerHookPayload({ event: 'Stop' })) {
    console.error(
      `${SKILL} --when hook.onStop: no hook payload on stdin; naught moved`,
    );
    return;
  }
  const { reflections: reflectionsLive, filesUnreadable } =
    getAllReflectionsLive({ cwd: input.cwd });

  // a corrupt record is skipped and named, so it never blinds the hook to its peers
  filesUnreadable.forEach((file) =>
    console.error(
      `${SKILL}: skipped a record that does not read: ${file}. drop it: rhx ${SKILL} del --slug ${path.basename(file, '.json')}`,
    ),
  );

  // a marker with no live record is stale (a crash mid-write, a hand rm); clear it, so node wakes
  // no more. an unreadable record keeps its marker, so each stop still names it until a del
  daoReflection.delMarkersStale({
    dir: input.dir,
    slugsKept: [
      ...reflectionsLive.map((reflection) => reflection.slug),
      ...filesUnreadable.map((file) => path.basename(file, '.json')),
    ],
  });
  if (!reflectionsLive.length) return;

  // only the head is asked, so only the head is weighed: a stop with no record in its turn is
  // one more stall; a record resets the count
  const turn = daoReflection.getOneTurn({ dir: input.dir }) ?? 0;
  const [head] = asReflectionsWeighed({
    reflections: reflectionsLive.slice(0, 1),
    turn,
  });
  daoReflection.set({ dir: input.dir, reflection: head! });
  daoReflection.setTurn({ dir: input.dir, turn: turn + 1 });

  // past the cap: the last hold already said so; this stop passes, and the head sleeps
  if (!isReflectionLive({ reflection: head! })) return;

  // the head blocks the stop with its next question
  const owed = asReflectionOwedStep({ reflection: head! })!;
  const peersLive = reflectionsLive.length - 1;
  const isLastHold = head!.stalls === REFLECT_RULES.stallsMax;
  emitLearnerHookBlock({
    lines: [
      `${SKILL} ${head!.slug}: ${owed.step} is owed. ${asReflectionOwedNudge({ reflection: head! })}`,
      `about: ${head!.about}`,
      owed.question,
      ...owed.prior,
      `record it: ${owed.cmd}`,
      ...(peersLive > 0
        ? [
            `(${peersLive} more reflection${peersLive === 1 ? '' : 's'} open, each asked after this one: rhx ${SKILL} get)`,
          ]
        : []),
      isLastHold
        ? `(this is the last hold: with no record, the next stop passes and ${head!.slug} sleeps until its next set. resume: rhx ${SKILL} get --slug ${head!.slug} · not yours? rhx ${SKILL} del --slug ${head!.slug})`
        : `(this block lifts after ${REFLECT_RULES.stallsMax} stops with no record, so a stuck reflection never traps the seat. not yours? rhx ${SKILL} del --slug ${head!.slug})`,
    ],
  });
};

/**
 * .what = emit the --help usage to stdout
 * .why = every user-faced op explains itself on demand (rule.require.help-on-demand)
 */
const emitHelp = (): void => {
  emitLearnerHeader({
    vibe: `${REFLECT_RULES.depths} deep, ${REFLECT_RULES.wides} wide`,
    command: SKILL,
  });
  [
    `   ├─ what = a ${REFLECT_RULES.depths}-deep, ${REFLECT_RULES.wides}-wide reflection on a correction, that drives itself`,
    '   ├─ usage',
    `   │  ├─ rhx ${SKILL} open --slug <class> --about '<the correction, one line>' [--file <reflection md>]`,
    `   │  ├─ rhx ${SKILL} set --slug <s> --depth N --why '<answer>' --skepticized '<strongest case against it, then the revision>'`,
    `   │  ├─ rhx ${SKILL} set --slug <s> --wide K --fix '<fix>' --kind solid|fluid --owner '<seat or repo>'`,
    `   │  ├─ rhx ${SKILL} get [--slug <s>]`,
    `   │  ├─ rhx ${SKILL} close --slug <s> [--file <reflection md>]    # the file is owed once: at open or here`,
    `   │  ├─ rhx ${SKILL} del --slug <s>    # drop one opened by mistake, or abandoned`,
    `   │  └─ rhx ${SKILL} --when hook.onStop    # the Stop hook, declared by the learner role`,
    '   ├─ the loop',
    '   │  ├─ each accepted set prints the next question, the prior answer in view; answer it at once',
    '   │  └─ depth comes from the answers: each depth builds on the last one, never sideways',
    '   ├─ set refuses (exit 2) when',
    '   │  ├─ the slug is not open, or already closed',
    '   │  ├─ a depth or wide is skipped, or already recorded',
    "   │  ├─ a depth shares no cause word with the last depth's why or skepticized revision (sideways)",
    `   │  ├─ --why is under ${REFLECT_RULES.whyCharsMin} chars or ${REFLECT_RULES.whyWordsMin} words; --skepticized under ${REFLECT_RULES.skepCharsMin} chars or ${REFLECT_RULES.skepWordsMin} words`,
    '   │  ├─ an answer or fix repeats an earlier one',
    `   │  ├─ depth ${REFLECT_RULES.depths} names a file, a pr number, or a date: it must state the class`,
    `   │  ├─ a wide comes before depth ${REFLECT_RULES.depths}, or a solid fix reads as a promise held in memory`,
    `   │  └─ the fix leaves fewer than ${REFLECT_RULES.solidMin} solid of ${REFLECT_RULES.wides} within reach`,
    `   ├─ close = refuses unless ${REFLECT_RULES.depths} deep, ${REFLECT_RULES.wides} wide, ${REFLECT_RULES.solidMin}+ solid; appends the section once, reads it back`,
    `   ├─ the Stop hook = blocks with the next question; after ${REFLECT_RULES.stallsMax} stops with no record it lifts (the last hold says so), and the reflection sleeps until its next set`,
    '   ├─ state = .agent/.cache/repo=bhrain/role=learner/skill=learn.via.reflect/',
    '   ├─ bound = one seat per tree: state is keyed on the tree, so two seats in one tree share each reflection and its stalls',
    '   └─ exit = 0 done · 1 malfunction · 2 refused, with its fix',
  ].forEach((line) => console.log(line));
};

/**
 * .what = cli entrypoint for the learn.via.reflect skill
 *
 * exits 0 on success, a no-op, or --help · 2 on a refusal the caller must fix
 */
export const learnViaReflect = async (): Promise<void> => {
  const cwd = process.cwd();
  try {
    const args = asArgsParsed({ argv: process.argv });
    if (args.isHelp) return emitHelp();
    const { repoRoot, dir } = getOneLearnerSkillCacheDir({ cwd, skill: SKILL });

    // the hook
    if (args.flags.when !== undefined) {
      if (args.verb)
        refuse({ reason: `--when takes no verb, got '${args.verb}'` });
      if (args.flags.when !== 'hook.onStop')
        refuse({
          reason: `--when takes hook.onStop, not '${args.flags.when}'`,
        });
      return runHookOnStop({ dir, cwd });
    }

    // the verbs
    if (!args.verb)
      refuse({
        reason: 'a verb is required: open | set | get | close | del',
        fix: `rhx ${SKILL} --help`,
      });
    if (args.verb === 'open')
      return runOpen({ dir, repoRoot, flags: args.flags });
    if (args.verb === 'set') return runSet({ dir, flags: args.flags });
    if (args.verb === 'get') return runGet({ dir, flags: args.flags });
    if (args.verb === 'close')
      return await runClose({ dir, repoRoot, flags: args.flags });
    if (args.verb === 'del') return runDel({ dir, flags: args.flags });
    refuse({
      reason: `unknown verb '${args.verb}': open | set | get | close | del`,
      fix: `rhx ${SKILL} --help`,
    });
  } catch (error) {
    if (!(error instanceof ConstraintError)) throw error;
    emitLearnerRefusal({ skill: SKILL, error });
    process.exitCode = 2; // not process.exit, so a piped stderr drains whole
  }
};
