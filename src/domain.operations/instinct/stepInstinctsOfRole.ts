import { asSkepticismDir } from '@src/domain.operations/skepticism/asSkepticismDir';

import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import * as path from 'node:path';
import { asInstinctConcernsVoiced } from './asInstinctConcernsVoiced';
import { asInstinctGlobsOfRole } from './asInstinctGlobsOfRole';
import { asInstinctHardAsksSettled } from './asInstinctHardAsksSettled';
import {
  asInstinctPlansOfStop,
  type InstinctPlan,
} from './asInstinctPlansOfStop';
import { asInstinctRecordsOwnerOfPour } from './asInstinctRecordsOwnerOfPour';
import { asInstinctRecordsOwnerSlug } from './asInstinctRecordsOwnerSlug';
import { asInstinctSoftChildArgs } from './asInstinctSoftChildArgs';
import { asInstinctSoftSpawnsSettled } from './asInstinctSoftSpawnsSettled';
import type { InstinctNudge, InstinctOfRole } from './asInstinctsConfig';
import { getOneInstinctOfStatus } from './getOneInstinctOfStatus';
import { setInstinctAskArtifact } from './meter/setInstinctAskArtifact';
import { setInstinctConcernsFlaggedOnce } from './setInstinctConcernsFlaggedOnce';
import {
  INSTINCT_BRAIN_DEFAULT,
  type InstinctAskContext,
  stepInstinct,
} from './stepInstinct';

/**
 * .what = one ask of one instinct, through the role link, with each claim flagged at most once
 * .why = the hard run and the soft child both ask the same way, so the two can never drift; and
 *        both meet the loop guard here, so a flag never opens a chain of turns
 */
export const stepInstinctOfEntry = async (
  input: {
    repoRoot: string;
    roleLink: string;
    role: string;
    instinct: InstinctOfRole;
    transcriptPath: string;
    route: string | null;

    /**
     * .what = the nudge this ask runs at, after the gate: what the meter rolls up by
     */
    nudge: InstinctNudge;

    /**
     * .what = whether this ask owns the stop's record check (`isInstinctRecordsOwner`)
     */
    isRecordsOwner: boolean;

    /**
     * .what = the trail the caller opened, or null to open one in the ask
     */
    logDir: string | null;
  },
  context?: InstinctAskContext,
): ReturnType<typeof stepInstinct> => {
  const result = await stepInstinctOfEntryAsked(input, context);

  // a skip may still carry the recorded contradictions, so it meets the gate and the guard too
  if (result.status === 'planned') return result;

  // only what the entry's replay earned is voiced; the rest stays in the trail, and is never
  // marked flagged, so a later earned voice still says it
  const voiced = asInstinctConcernsVoiced({
    instinct: input.instinct,
    concerns: result.concerns,
    contradictions: result.contradictions,
  });
  const guarded = await setInstinctConcernsFlaggedOnce({
    repoRoot: input.repoRoot,
    transcriptPath: input.transcriptPath,
    slug: input.instinct.slug,
    concerns: voiced,
  });

  // a flag the seat left unanswered is held back, never said twice, and recorded as the miss
  if (guarded.concernsUnanswered.length > 0 && result.logDir)
    await setInstinctAskArtifact({
      logDir: result.logDir,
      artifact: 'unanswered',
      content: { concerns: guarded.concernsUnanswered },
    });
  return { ...result, concerns: guarded.concernsFresh };
};

/**
 * .what = the ask itself, with each glob prefixed by the role link
 */
const stepInstinctOfEntryAsked = (
  input: {
    repoRoot: string;
    roleLink: string;
    role: string;
    instinct: InstinctOfRole;
    transcriptPath: string;
    route: string | null;
    nudge: InstinctNudge;
    isRecordsOwner: boolean;
    logDir: string | null;
  },
  context: InstinctAskContext | undefined,
): ReturnType<typeof stepInstinct> =>
  stepInstinct(
    {
      entry: {
        slug: input.instinct.slug,
        role: input.role,
        nudge: input.nudge,
      },
      recordsDir: input.isRecordsOwner
        ? asSkepticismDir({ repoRoot: input.repoRoot, route: input.route })
        : null,
      logDir: input.logDir,
      rules: asInstinctGlobsOfRole({
        globs: input.instinct.rules,
        roleLink: input.roleLink,
      }),
      refs: asInstinctGlobsOfRole({
        globs: input.instinct.refs,
        roleLink: input.roleLink,
      }),
      optionalRules: false,
      transcriptPath: input.transcriptPath,
      filter: input.instinct.filter,
      requires: input.instinct.requires,
      brain: INSTINCT_BRAIN_DEFAULT,
      mode: 'apply',
      cwd: input.repoRoot,
    },
    context,
  );

/**
 * .what = spawn the soft instincts of one stop as one detached child, which asks each and then
 *         says each nudge
 * .why = a soft nudge never makes the stop wait: the hook returns at once, and the child lives
 *        on to deliver the nudges into the seat's next turn. one child per stop, not one per
 *        instinct, so it can prime the shared judge prefix with its first ask and pour the rest
 *        after it (rule.forbid.cold-pour-of-a-shared-prefix); a detached child per instinct
 *        could never be awaited, so N of them would all fire cold
 * .note = a spawn fault is advice lost, so it never fails the stop, yet it is never silent: an
 *         absent rhx returns as a fault the hook names, and a later spawn error goes to stderr
 */
const setInstinctSoftChildSpawned = (input: {
  repoRoot: string;
  role: string;
  slugs: [string, ...string[]];
  transcriptPath: string;
}): { fault: string | null } => {
  // no rhx in the repo: the child could never run, so say so now
  const bin = path.join(input.repoRoot, 'node_modules', '.bin', 'rhx');
  if (!existsSync(bin))
    return {
      fault: `no rhx at ${path.relative(input.repoRoot, bin)}, so the soft child cannot spawn; run npm install`,
    };

  const child = spawn(
    bin,
    asInstinctSoftChildArgs({
      role: input.role,
      slugs: input.slugs,
      transcriptPath: input.transcriptPath,
    }),
    { cwd: input.repoRoot, detached: true, stdio: 'ignore' },
  );

  // a later spawn fault arrives as an event: named on stderr behind its class, never a crash of
  // the stop. exit 1 lets the stop pass and shows the stderr (exit 0 would drop it); a hold's
  // exit 2 is never downgraded
  child.on('error', (error) => {
    process.stderr.write(
      `💥 MalfunctionError: instinct soft child of ${input.slugs.join(', ')} failed to spawn, the stop passes: ${error.message}\n`,
    );
    if (process.exitCode !== 2) process.exitCode = 1;
  });
  child.unref();
  return { fault: null };
};

/**
 * .what = run every enabled instinct of one role at a stop: hold on the hard ones, spawn the soft
 * .why = the hook's one call. a disabled instinct exits before the brain, so it costs zero asks;
 *        a hard nudge holds the stop only once its replay cleared the gate, and fails open
 *
 * .note = hard asks run concurrently, since each is independent (rule.forbid.serial-reviews-
 *         that-could-pour), after the first: every entry's prefix leads with the same judge
 *         briefs, so the first ask writes them to the cache and the rest read them
 *         (rule.require.prime-the-shared-prefix-before-a-pour). a fault in one is recorded and
 *         lets the stop pass
 * .note = a stop already held once (`isStopHeldBefore`) runs every entry soft: the loop guard
 */
export const stepInstinctsOfRole = async (input: {
  repoRoot: string;
  role: string;
  to: string | null;
  transcriptPath: string;
  isStopHeldBefore: boolean;

  /**
   * .what = the bound route, or null; its `.skepticism/` holds the records citations are checked against
   */
  route: string | null;
}): Promise<{
  enabled: number;
  spawned: string[];
  held: string | null;
  faults: Array<{ slug: string; fault: string }>;
}> => {
  // only the enabled instincts run
  const status = await getOneInstinctOfStatus({
    repoRoot: input.repoRoot,
    role: input.role,
    to: input.to,
  });
  const plans = asInstinctPlansOfStop({
    instincts: status.instincts,
    isStopHeldBefore: input.isStopHeldBefore,
  });

  // soft: one child per stop, spawned and left; it asks the first soft instinct to prime the
  // shared judge prefix, then pours the rest. a child that cannot spawn is a fault on each slug
  const slugsSoft = plans.soft.map((plan) => plan.instinct.slug);
  const [slugFirst, ...slugsRest] = slugsSoft;
  const spawnSoft =
    slugFirst === undefined
      ? null
      : setInstinctSoftChildSpawned({
          repoRoot: input.repoRoot,
          role: input.role,
          slugs: [slugFirst, ...slugsRest],
          transcriptPath: input.transcriptPath,
        });
  const spawns = slugsSoft.map((slug) => ({
    slug,
    fault: spawnSoft?.fault ?? null,
  }));

  // hard: the first ask primes the shared judge prefix, then the rest pour concurrently; every
  // one is settled, so a fault in the prime never blocks the pour
  const askHard = (ask: { plan: InstinctPlan; ownerSlug: string | null }) =>
    stepInstinctOfEntry({
      repoRoot: input.repoRoot,
      roleLink: status.roleLink,
      role: input.role,
      instinct: ask.plan.instinct,
      transcriptPath: input.transcriptPath,
      route: input.route,
      nudge: 'hard',
      isRecordsOwner: ask.plan.instinct.slug === ask.ownerSlug,
      logDir: null,
    });
  const ownerSlug = asInstinctRecordsOwnerSlug({
    instincts: status.instincts,
  });
  const settledPrime = await Promise.allSettled(
    plans.hard.slice(0, 1).map((plan) => askHard({ plan, ownerSlug })),
  );

  // an owner whose prime faulted never read the records; the first pour ask reads them instead
  const ownerSlugOfPour = asInstinctRecordsOwnerOfPour({
    ownerSlug,
    plansHard: plans.hard,
    settledPrime,
  });
  const settledPour = await Promise.allSettled(
    plans.hard
      .slice(1)
      .map((plan) => askHard({ plan, ownerSlug: ownerSlugOfPour })),
  );
  const hard = asInstinctHardAsksSettled({
    plans: plans.hard,
    settled: [...settledPrime, ...settledPour],
  });

  const soft = asInstinctSoftSpawnsSettled({ spawns });

  return {
    enabled: plans.enabled.length,
    spawned: soft.spawned,
    held: hard.held,
    faults: [...soft.faults, ...hard.faults],
  };
};
