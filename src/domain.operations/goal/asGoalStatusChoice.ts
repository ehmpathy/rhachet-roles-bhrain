import { BadRequestError } from 'helpful-errors';

import {
  type AchieverGoalStatusChoice,
  GOAL_STATUS_CHOICES,
} from '@src/domain.objects/Achiever/AchieverGoal';

/**
 * .what = a goal status the caller named, checked against the closed set
 * .why = a status word outside the set (`done`) would skip the reason and the done check, so it
 *        halts at the boundary and names the words the set holds
 */
export const asGoalStatusChoice = (input: {
  value: string;
}): AchieverGoalStatusChoice => {
  const choice = GOAL_STATUS_CHOICES.find((entry) => entry === input.value);
  if (choice) return choice;
  throw new BadRequestError(`unrecognized status: ${input.value}`, {
    hint: `pass one of: ${GOAL_STATUS_CHOICES.join(', ')}`,
  });
};
