import { ConstraintError, MalfunctionError } from 'helpful-errors';

import { asReviewRunMetricsRealized } from '@src/domain.operations/review/asReviewRunMetricsRealized';
import { genLogDirName } from '@src/domain.operations/review/genLogDirName';
import { withDeadline } from '@src/domain.operations/review/withDeadline';
import { getAllSkepticismContradictions } from '@src/domain.operations/skepticism/getAllSkepticismContradictions';
import { isHumanTurn } from '@src/domain.operations/transcript/isHumanTurn';
import { getOneBrainReplOfAnthropic } from '@src/infra/brain/getOneBrainReplOfAnthropic';
import { getOneInstinctBrainStackFault } from '@src/infra/brain/getOneInstinctBrainStackFault';
import { isErrnoOfCode } from '@src/infra/fs/isErrnoOfCode';
import { asStringsSortedUnique } from '@src/utils/asStringsSortedUnique';
import { enumFilesFromGlob } from '@src/utils/enumFilesFromGlob';

import { createReadStream } from 'node:fs';
import * as path from 'node:path';
import * as readline from 'node:readline';
import { asInstinctCitesOfText } from './asInstinctCitesOfText';
import { asInstinctConcernsDropped } from './asInstinctConcernsDropped';
import { asInstinctConcernsOffMarkedLines } from './asInstinctConcernsOffMarkedLines';
import { asInstinctEntryLean } from './asInstinctEntryLean';
import { asInstinctPrompt } from './asInstinctPrompt';
import {
  asInstinctSkipReason,
  type InstinctRequires,
} from './asInstinctSkipReason';
import {
  asInstinctTextFromTranscript,
  type InstinctFilter,
} from './asInstinctTextFromTranscript';
import { asInstinctTextPrefiltered } from './asInstinctTextPrefiltered';
import { asInstinctTextQuestioned } from './asInstinctTextQuestioned';
import { asTranscriptEntryOrNull } from './asTranscriptEntryOrNull';
import { getAllInstinctBriefsRead } from './getAllInstinctBriefsRead';
import {
  INSTINCT_CONCERNS_SCHEMA,
  type InstinctConcerns,
} from './INSTINCT_CONCERNS_SCHEMA';
import { INSTINCT_HOOK_TIMEOUT_SECONDS } from './INSTINCT_HOOK_TIMEOUT_SECONDS';
import { asInstinctAskFaultRecord } from './meter/asInstinctAskFaultRecord';
import { asInstinctAskPrefix } from './meter/asInstinctAskPrefix';
import {
  DIR_OF_INSTINCT_LOGS,
  type InstinctAskArgsRecord,
} from './meter/InstinctAskRecord';
import { setInstinctAskArtifact } from './meter/setInstinctAskArtifact';
import { withInstinctAskFaultRecorded } from './meter/withInstinctAskFaultRecorded';

/**
 * .what = the default instinct brain, a versionless tier slug
 * .why = the repl drives claude code on the ambient oauth login, so an ask needs no key
 *        (rule.require.versionless-brain-defaults)
 */
export const INSTINCT_BRAIN_DEFAULT = 'claude/code/haiku';

/**
 * .what = the bound on one ask's wait, past which it fails open
 * .why = one ask cannot run away; it sits 5s below the hook's kill, derived from the same clock, so
 *        a hard nudge's fault is its own, named in the trail, never a hook the platform reaped
 * .note = a hard stop that runs a prime then a pour still spans two asks; one deadline per stop is
 *         edge 6 of `.dream/v2026_11_27.fix.instinct-delivery-and-guard-edges.md`
 */
export const INSTINCT_ASK_TIMEOUT_MS =
  INSTINCT_HOOK_TIMEOUT_SECONDS * 1_000 - 5_000;

/**
 * .what = the outcome of one instinct ask
 * .why = `skipped` names why no brain was called, so a zero-cost ask is visible, never silent
 */
export type InstinctResult =
  | {
      status: 'skipped';
      reason: string;
      concerns: InstinctConcerns['concerns'];

      /**
       * .what = the concerns that are recorded contradictions, a deterministic subset of `concerns`
       * .why = a fact, never a judgment: it may be voiced before the entry's replay earns its brain
       */
      contradictions: InstinctConcerns['concerns'];

      /**
       * .what = the ask's trail, or null where the skip came before the trail opened
       */
      logDir: string | null;
    }
  | { status: 'planned'; text: string; rules: string[]; refs: string[] }
  | {
      status: 'asked';
      concerns: InstinctConcerns['concerns'];

      /**
       * .what = the concerns that are recorded contradictions, a deterministic subset of `concerns`
       */
      contradictions: InstinctConcerns['concerns'];
      logDir: string;

      /**
       * .what = whether the brain ask faulted, so `concerns` holds the record-check contradictions alone
       * .why = the free facts still ship, yet a caller that counts brain health (the daemon breaker)
       *        must see the fault, never a clean ask
       */
      isBrainFaulted: boolean;
    };

/**
 * .what = the brain lookup an instinct asks through, injectable
 * .why = the default reads the registered anthropic repls; a test injects one that replays a
 *        recorded `output.response.json`, so the earned voice path runs with no live call
 */
export interface InstinctAskContext {
  getBrain: typeof getOneBrainReplOfAnthropic;

  /**
   * .what = how long one brain call may run; `INSTINCT_ASK_TIMEOUT_MS` when absent
   * .why = that default derives from the Stop hook's kill clock; the daemon runs under no hook,
   *        so it passes its own deadline, or a large batch would time out forever
   */
  askTimeoutMs?: number;
}
export const INSTINCT_ASK_CONTEXT_DEFAULT: InstinctAskContext = {
  getBrain: getOneBrainReplOfAnthropic,
};

/**
 * .what = the files a set of globs names, from the repo root
 * .note = rules and refs sit behind the role link, so their walk follows links; a cites glob is a
 *         `**` walk over the whole repo, whose records live in real `.skepticism/` dirs, so its
 *         walk never follows one (a followed link there exhausted the daemon's heap)
 */
const getAllFilesOfGlobs = async (input: {
  globs: string[];
  cwd: string;
  isLinkFollowed: boolean;
}): Promise<string[]> => {
  const found = await Promise.all(
    input.globs.map((glob) =>
      enumFilesFromGlob({
        glob,
        cwd: input.cwd,
        ignore: ['**/node_modules/**'],
        isLinkFollowed: input.isLinkFollowed,
      }),
    ),
  );
  return asStringsSortedUnique({ lists: found });
};

/**
 * .what = the entries of the last turn of a jsonl transcript (the last human prompt on), and the
 *         count of lines that did not parse
 * .why = a session transcript has no bound (one measured at 132 MB), and every enabled instinct
 *        reads it at each stop. a stream holds one line at a time, and only the last turn is
 *        kept, so the memory an ask holds is one turn, never the file
 * .note = a path the caller named wrong (absent, a dir) is a ConstraintError; any other read
 *         fault is a MalfunctionError
 */
const getAllTranscriptEntries = async (input: {
  transcriptPath: string;
}): Promise<{ entries: Record<string, unknown>[]; linesTorn: number }> => {
  try {
    const lines = readline.createInterface({
      input: createReadStream(input.transcriptPath, 'utf-8'),
      crlfDelay: Infinity,
    });
    // .note = deliberate mutation: a stream yields one line at a time, so the window and the torn
    //         count accumulate in place; neither leaves this function but as the return
    const kept: Record<string, unknown>[] = [];
    const torn = { count: 0 };
    for await (const line of lines) {
      if (!line.trim()) continue;
      const entry = asTranscriptEntryOrNull({ line });
      if (entry === null) torn.count += 1;
      if (entry === null) continue;

      // a human prompt opens a new turn: the turns before it are never read, so drop them
      if (isHumanTurn(entry)) kept.length = 0;

      // keep what the instinct reads; a tool's body is never judged, so it is never held
      kept.push(asInstinctEntryLean({ entry }));
    }
    return { entries: kept, linesTorn: torn.count };
  } catch (error) {
    // a node fs error may cross realms (a jest vm), so it is read by its code, never instanceof
    const isPathWrong = ['ENOENT', 'EISDIR', 'ENOTDIR'].some((code) =>
      isErrnoOfCode({ error, code }),
    );
    const fault =
      typeof error === 'object' && error !== null && 'message' in error
        ? String(error.message)
        : String(error);
    if (isPathWrong)
      throw new ConstraintError('no transcript to read at that path', {
        transcriptPath: input.transcriptPath,
        fault,
        hint: 'pass --transcript <path to a .jsonl session transcript>',
      });
    const isReadFault = ['EACCES', 'EPERM', 'EIO', 'EMFILE'].some((code) =>
      isErrnoOfCode({ error, code }),
    );
    if (isReadFault)
      throw new MalfunctionError('the transcript read failed', {
        transcriptPath: input.transcriptPath,
        fault,
        hint: 'check the file is readable by this process',
      });
    throw error;
  }
};

/**
 * .what = one instinct ask: filter the turn, prefilter backed lines, ask the cheap brain for the
 *         capped concerns shape, and write the log trail
 * .why = the primitive every instinct composes; it holds no question of its own. the rules carry
 *        the question, as a review's rules carry its rubric
 * .note = it does know one role's grammar: the skeptic's basis marks (`read:`, `guess:`,
 *         `(record: …)`) and its `.skepticism/` records. the skeptic is the one role that declares
 *         instincts, so the lift to injected marks and verifiers waits on a second (fulcrum F060)
 */
export const stepInstinct = async (
  input: {
    rules: string[];
    refs: string[];
    optionalRules: boolean;
    transcriptPath: string;
    filter: InstinctFilter;
    brain: string;
    mode: 'plan' | 'apply';
    cwd: string;

    /**
     * .what = the `.skepticism/` dir whose records each `(record: $slug)` citation is checked
     *         against, or null where another ask of this stop owns the check
     * .why = the check is one fact per stop; asked by every instinct, it would race to say the
     *        same contradiction under whichever instinct won
     */
    recordsDir: string | null;

    /**
     * .what = the trail dir a caller names up front, or null to mint one here
     * .why = an ask that rejects returns no `logDir`, so a caller that must read the fault it
     *        left (`output.fault.json`) names the dir before the ask
     */
    logDir: string | null;

    /**
     * .what = the instinct entry that asks, or null for a hand run; the meter rolls up by it
     */
    entry: InstinctAskArgsRecord['entry'];

    /**
     * .what = what the turn must hold before the brain is called; `question` skips a turn with no `?`
     */
    requires: InstinctRequires;

    /**
     * .what = the entries to judge, already sliced by the daemon, or null to read the last turn
     *         of `transcriptPath` here
     * .why = the daemon judges a batch past its cursor, never the whole last turn; the hand run
     *        keeps its own read (vision t18)
     */
    entries: Record<string, unknown>[] | null;

    /**
     * .what = globs whose files load only where the judged text cites them (fulcrum F004)
     * .why = a record cited by `(record: $slug)` or a `path:line` cite is the basis a flag would
     *        doubt, so the judge reads it; an uncited file costs prefix and earns naught
     */
    cites: string[];
  },
  context: InstinctAskContext = INSTINCT_ASK_CONTEXT_DEFAULT,
): Promise<InstinctResult> => {
  // a plan writes no trail; it is a hand look, and prints what it found
  if (input.mode === 'plan')
    return stepInstinctBody({ ...input, logDir: null }, context);

  // an apply opens its trail before any step, so a fault anywhere leaves `output.fault.json`,
  // and a dead instinct never reads as a quiet one
  const logDir =
    input.logDir ?? path.join(input.cwd, DIR_OF_INSTINCT_LOGS, genLogDirName());
  return withInstinctAskFaultRecorded({ logDir, entry: input.entry }, () =>
    stepInstinctBody({ ...input, logDir }, context),
  );
};

/**
 * .what = the ask's steps, inside whatever fault trail the caller opened
 */
const stepInstinctBody = async (
  input: Omit<Parameters<typeof stepInstinct>[0], 'logDir'> & {
    logDir: string | null;
  },
  context: InstinctAskContext,
): Promise<InstinctResult> => {
  // find the rules and refs; no rules is a skip only when declared optional
  const rules = await getAllFilesOfGlobs({
    globs: input.rules,
    cwd: input.cwd,
    isLinkFollowed: true,
  });
  const refs = await getAllFilesOfGlobs({
    globs: input.refs,
    cwd: input.cwd,
    isLinkFollowed: true,
  });
  if (rules.length === 0 && input.optionalRules)
    return {
      status: 'skipped',
      reason: 'no rules matched (--optional rules)',
      concerns: [],
      contradictions: [],
      logDir: null,
    };
  if (rules.length === 0)
    throw new ConstraintError('no rules matched', {
      rules: input.rules,
      hint: 'pass --rules <glob> that matches at least one brief, or --optional rules',
    });

  // the turn's words, as the filter keeps them: the daemon's batch, else the last turn on disk
  const { entries, linesTorn } =
    input.entries === null
      ? await getAllTranscriptEntries({ transcriptPath: input.transcriptPath })
      : {
          entries: input.entries.map((entry) => asInstinctEntryLean({ entry })),
          linesTorn: 0,
        };
  const textFiltered = asInstinctTextFromTranscript({
    entries,
    filter: input.filter,
  });

  // the cited files: what the cites globs match, kept only where the text cites it
  const citesMatched = await getAllFilesOfGlobs({
    globs: input.cites,
    cwd: input.cwd,
    isLinkFollowed: false,
  });
  const citesOfText = asInstinctCitesOfText({
    text: textFiltered,
    cwd: input.cwd,
    matched: citesMatched,
  });
  const refsWithCites = asStringsSortedUnique({
    lists: [refs, citesOfText.inGlob],
  });

  // the plan: the lines a flag could land on, with no read of the records. it decides whether
  // to ask; the brain still reads the whole of `textFiltered`, so each basis sits by its claim
  const text = asInstinctTextPrefiltered({ text: textFiltered });
  if (input.mode === 'plan' || input.logDir === null)
    return { status: 'planned', text, rules, refs: refsWithCites };
  const logDir = input.logDir;

  // the record check, before the prefilter drops each cited line: the prefilter trusts a
  // `(record: …)` mark only because this verifies it, else a cited absent slug is a free pass.
  // one ask per stop owns it; the rest read null
  const contradictions =
    input.recordsDir === null
      ? []
      : await getAllSkepticismContradictions({
          dir: input.recordsDir,
          cwd: input.cwd,
          text: textFiltered,
        });

  // the briefs: rules then refs, read once, byte-stable, as the cached system prefix
  const briefsRead = await getAllInstinctBriefsRead({
    files: [...rules, ...refsWithCites],
  });

  // whether the brain is asked at all
  const skipReason = asInstinctSkipReason({
    textPrefiltered: text,
    textQuestioned: asInstinctTextQuestioned({
      entries,
      filter: input.filter,
    }),
    requires: input.requires,
  });

  // what the ask was told, before the brain is called: an ask that faults after it billed still
  // leaves its args, so the meter grades it unknown rather than lose it
  await setInstinctAskArtifact({
    logDir,
    artifact: 'args',
    content: {
      transcript: input.transcriptPath,
      filter: input.filter,
      brain: input.brain,
      rules,
      refs: refsWithCites,
      citesOutsideGlob: citesOfText.outGlob,
      entry: input.entry,
      prefix: asInstinctAskPrefix({ briefs: briefsRead }),
      text: { chars: skipReason ? 0 : textFiltered.length },
      transcriptLinesTorn: linesTorn,
    },
  });

  // a skip: no brain, and a record of it, so the asks that cost naught count
  if (skipReason) {
    await setInstinctAskArtifact({
      logDir,
      artifact: 'skipped',
      content: { reason: skipReason, contradictions: contradictions.length },
    });
    return {
      status: 'skipped',
      reason: skipReason,
      concerns: contradictions,
      contradictions,
      logDir,
    };
  }

  // the brain's judgment. a fault there is the brain's alone: the record check already holds its
  // facts, so they still reach the caller, and the fault keeps its own record in the trail
  try {
    const concerns = await getAllInstinctConcernsOfBrain(
      { ...input, logDir, briefsRead, textFiltered },
      context,
    );
    return {
      status: 'asked',
      concerns: [...contradictions, ...concerns],
      contradictions,
      logDir,
      isBrainFaulted: false,
    };
  } catch (error) {
    if (contradictions.length === 0) throw error;
    await setInstinctAskArtifact({
      logDir,
      artifact: 'fault',
      content: asInstinctAskFaultRecord({ error, entry: input.entry }),
    });
    return {
      status: 'asked',
      concerns: contradictions,
      contradictions,
      logDir,
      isBrainFaulted: true,
    };
  }
};

/**
 * .what = the brain's concerns over one turn: the ask, its cost, its capped reply, the drop of
 *         concerns on marked lines
 * .why = the one paid step of an ask, split out so its fault cannot take the free facts with it
 */
const getAllInstinctConcernsOfBrain = async (
  input: {
    brain: string;
    logDir: string;
    briefsRead: Awaited<ReturnType<typeof getAllInstinctBriefsRead>>;
    textFiltered: string;
  },
  context: InstinctAskContext,
): Promise<InstinctConcerns['concerns']> => {
  const { logDir, briefsRead, textFiltered } = input;

  // the stack the figures were measured on, read at each ask, not only at enable: a reinstall or a
  // downgrade after enable would otherwise bill every stop on a brain that runs tools and caches naught
  const stackFault =
    input.brain === INSTINCT_BRAIN_DEFAULT
      ? getOneInstinctBrainStackFault({ slug: input.brain })
      : null;
  if (stackFault)
    throw new ConstraintError(
      `the instinct brain stack is unmeasured: ${stackFault.fault}`,
      {
        brain: input.brain,
        hint: stackFault.hint,
      },
    );

  // the brain: the repl tier slug, no tools
  const brain = context.getBrain({ slug: input.brain });
  if (!brain)
    throw new ConstraintError('the instinct brain is not registered', {
      brain: input.brain,
      hint: `pass --brain ${INSTINCT_BRAIN_DEFAULT}`,
    });

  // the ask
  const prompt = asInstinctPrompt({ text: textFiltered });
  await setInstinctAskArtifact({ logDir, artifact: 'prompt', content: prompt });
  const response = await withDeadline(
    {
      operation: () =>
        brain.ask({
          role: {
            briefs: briefsRead.map((brief) => ({ get: async () => brief })),
          },
          prompt,
          // no tools; low effort: haiku 5.5 sets its own thought length and ignores a budget, but low
          // effort halves it (measured 2026-12-01: ~1,000 thought tokens vs 1,700-3,800 at default)
          plugs: { tools: [], effort: 'low' },
          schema: { output: INSTINCT_CONCERNS_SCHEMA },
        } as never), // .note = external boundary: rhachet types a brief as its Artifact, while the repl reads only .get(); remove once its ask input takes a plain brief reader
      timeoutMs: context.askTimeoutMs ?? INSTINCT_ASK_TIMEOUT_MS,
    },
    {
      asError: ({ timeoutMs }) =>
        new MalfunctionError('the instinct ask timed out', {
          timeoutMs,
          logDir,
          hint: 'the stop passes; a hard nudge fails open. read the trail for what the ask was told',
        }),
    },
  );

  // what it cost, measured, before the reply is judged: a malformed reply still billed
  if (response.metrics)
    await setInstinctAskArtifact({
      logDir,
      artifact: 'realized',
      content: asReviewRunMetricsRealized({
        metrics: response.metrics,
        time: response.metrics.cost.time,
      }),
    });

  // the reply, in its capped shape
  const parsed = INSTINCT_CONCERNS_SCHEMA.safeParse(response.output);
  if (!parsed.success)
    throw new MalfunctionError('the instinct reply broke its shape', {
      brain: input.brain,
      issues: parsed.error.issues,
      logDir,
      hint: 'read the reply in the logDir trail; a repeat on one brain means pick another via the instinct brain choice',
    });

  // a marked line names its own basis, so a concern the brain raised on it is dropped; the trail
  // keeps both, so a drop is never silent
  const concerns = asInstinctConcernsOffMarkedLines({
    concerns: parsed.data.concerns,
    text: textFiltered,
  });
  await setInstinctAskArtifact({
    logDir,
    artifact: 'response',
    content: {
      concerns,
      concernsOnMarkedLines: asInstinctConcernsDropped({
        concernsAll: parsed.data.concerns,
        concernsKept: concerns,
      }),
    },
  });
  return concerns;
};
