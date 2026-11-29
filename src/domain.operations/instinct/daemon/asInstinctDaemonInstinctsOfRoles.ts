import type { InstinctPlan } from '../asInstinctPlansOfStop';
import type { InstinctOfRole } from '../asInstinctsConfig';

/**
 * .what = one instinct the daemon asks for one session, with its role and its nudge
 */
export interface InstinctDaemonInstinctOfSession {
  role: string;
  roleLink: string;
  instinct: InstinctOfRole;
  nudge: 'soft' | 'hard';
  isRecordsOwner: boolean;
}

/**
 * .what = every instinct a session's roles enable, hard ones first within each role
 * .why = the tick asks each one; hard first, so the verdict a held stop waits on is primed and
 *        asked ahead of one that is only voiced
 */
export const asInstinctDaemonInstinctsOfRoles = (input: {
  roles: Array<{
    role: string;
    roleLink: string;
    plans: { hard: InstinctPlan[]; soft: InstinctPlan[] };
    ownerSlug: string | null;
  }>;
}): InstinctDaemonInstinctOfSession[] =>
  input.roles.flatMap((each) =>
    [...each.plans.hard, ...each.plans.soft].map((plan) => ({
      role: each.role,
      roleLink: each.roleLink,
      instinct: plan.instinct,
      nudge: plan.nudge,
      isRecordsOwner: plan.instinct.slug === each.ownerSlug,
    })),
  );
