import type { AchieverGoal } from '@src/domain.objects/Achiever/AchieverGoal';
import { asTreeBranchMarkers } from '@src/infra/cli/asTreeBranchMarkers';

/**
 * .what = the lines a boot prints for the goals the clone set aside until a time or an event
 * .why = a deferred goal is terminal for the stop, so only the boot can put it back in view;
 *        each row names the slug, the ask, and when the goal resumes
 */
export const asDeferredGoalLines = (input: {
  goals: AchieverGoal[];
}): string[] => {
  if (!input.goals.length) return [];
  return [
    '🦉 deferred goals wait for you',
    '',
    '💎 goal.triage.next --when hook.onBoot',
    `   └─ deferred (${input.goals.length})`,
    ...input.goals.flatMap((goal, index) => {
      const { elbow, stem } = asTreeBranchMarkers({
        isLast: index === input.goals.length - 1,
      });
      return [
        `      ${elbow} (${index + 1})`,
        `      ${stem}├─ slug = ${goal.slug}`,
        `      ${stem}├─ why.ask = ${goal.why?.ask ?? '(no ask)'}`,
        `      ${stem}└─ resumes = ${goal.status.reason}`,
      ];
    }),
  ];
};
