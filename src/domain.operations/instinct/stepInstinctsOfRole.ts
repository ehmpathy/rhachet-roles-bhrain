import { asInstinctAsksSettled } from './asInstinctAsksSettled';
import {
  asInstinctPlansOfStop,
  type InstinctPlan,
} from './asInstinctPlansOfStop';
import { asInstinctRecordsOwnerOfPour } from './asInstinctRecordsOwnerOfPour';
import { asInstinctRecordsOwnerSlug } from './asInstinctRecordsOwnerSlug';
import { getOneInstinctOfStatus } from './getOneInstinctOfStatus';
import type { InstinctAskContext } from './stepInstinct';
import { stepInstinctOfEntry } from './stepInstinctOfEntry';

/**
 * .what = run every enabled instinct of one role over the last turn, now: the hard nudges hold,
 *         the soft ones are returned for the caller to print
 * .why = the hand run's one call: a human at the terminal wants each verdict at once, so no ask
 *        is left to a detached child (the hooks press the daemon's doorbell instead). a disabled
 *        instinct exits before the brain, so it costs zero asks
 *
 * .note = asks run concurrently, since each is independent (rule.forbid.serial-reviews-that-
 *         could-pour), after the first: every entry's prefix leads with the same judge briefs, so
 *         the first ask writes them to the cache and the rest read them
 *         (rule.require.prime-the-shared-prefix-before-a-pour). a fault in one is recorded and
 *         the rest still settle
 */
export const stepInstinctsOfRole = async (
  input: {
    repoRoot: string;
    role: string;
    to: string | null;
    transcriptPath: string;

    /**
     * .what = the bound route, or null; its `.skepticism/` holds the records citations are checked against
     */
    route: string | null;
  },
  context?: InstinctAskContext,
): Promise<{
  enabled: number;

  /**
   * .what = the soft nudge texts, for the caller to print; they never hold
   */
  nudges: string[];
  held: string | null;
  faults: Array<{ slug: string; fault: string }>;
}> => {
  // only the enabled instincts run
  const status = await getOneInstinctOfStatus({
    repoRoot: input.repoRoot,
    role: input.role,
    to: input.to,
  });
  const plans = asInstinctPlansOfStop({ instincts: status.instincts });

  // the hard asks lead, so a hold is never queued behind a soft ask; the first primes the shared
  // judge prefix, then the rest pour concurrently. every one is settled, so a fault in the prime
  // never blocks the pour
  const plansAll = [...plans.hard, ...plans.soft];
  const askOne = (ask: { plan: InstinctPlan; ownerSlug: string | null }) =>
    stepInstinctOfEntry(
      {
        repoRoot: input.repoRoot,
        roleLink: status.roleLink,
        role: input.role,
        instinct: ask.plan.instinct,
        transcriptPath: input.transcriptPath,
        route: input.route,
        nudge: ask.plan.nudge,
        isRecordsOwner: ask.plan.instinct.slug === ask.ownerSlug,
        logDir: null,
        entries: null,
        askKey: null,
      },
      context,
    );
  const ownerSlug = asInstinctRecordsOwnerSlug({
    instincts: status.instincts,
  });
  const settledPrime = await Promise.allSettled(
    plansAll.slice(0, 1).map((plan) => askOne({ plan, ownerSlug })),
  );

  // an owner whose prime faulted never read the records; the first pour ask reads them instead
  const ownerSlugOfPour = asInstinctRecordsOwnerOfPour({
    ownerSlug,
    plansOfPour: plansAll,
    settledPrime,
  });
  const settledPour = await Promise.allSettled(
    plansAll
      .slice(1)
      .map((plan) => askOne({ plan, ownerSlug: ownerSlugOfPour })),
  );
  const settled = [...settledPrime, ...settledPour];

  // the pour keeps input order, so the hard asks are the head of `settled`
  const hard = asInstinctAsksSettled({
    plans: plans.hard,
    settled: settled.slice(0, plans.hard.length),
  });
  const soft = asInstinctAsksSettled({
    plans: plans.soft,
    settled: settled.slice(plans.hard.length),
  });

  return {
    enabled: plans.enabled.length,
    nudges: soft.texts,
    held: hard.held,
    faults: [...hard.faults, ...soft.faults],
  };
};
