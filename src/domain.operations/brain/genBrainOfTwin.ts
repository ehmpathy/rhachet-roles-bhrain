import { BadRequestError } from 'helpful-errors';
import type { BrainAtom, BrainChoice, BrainRepl, ContextBrain } from 'rhachet';

import { asSlugOfBrainTwin } from '@src/domain.operations/brain/asSlugOfBrainTwin';
import { genReviewBrain } from '@src/domain.operations/brain/genReviewBrain';

/**
 * .what = the brain a re-ask may ride to meet another host: the twin, or null where none exists
 * .why = a lookless answer came from the host the tier tried first. the second ask leaves that
 *        host by an order change alone; no filter names a host
 *
 * .note = null where the brain has no slug, its slug has no twin, or the package does not
 *         register the twin. the caller decides what a brain with no twin does: an ask that
 *         must not fail to look rides the same brain, and an ask that only strengthens a
 *         verdict is not sent. any other fault passes through, for the caller to fail loud on
 */
export const genBrainOfTwin = async (input: {
  brain: ContextBrain<BrainChoice>;
  creds?: { keyrack: { owner: string; env: 'test' | 'prep' | 'prod' } };
  /** a test door: the atoms to register, so a test needs no peer to have registered them */
  brains?: { atoms: BrainAtom[]; repls: BrainRepl[] };
}): Promise<ContextBrain<BrainChoice> | null> => {
  // a brain with no slug or no twin has none to meet
  const slug = input.brain.brain.choice.slug;
  if (typeof slug !== 'string') return null;
  const slugTwin = asSlugOfBrainTwin({ slug });
  if (slugTwin === null) return null;

  // boot the twin; an unregistered one is a lookup fault, and no twin exists
  try {
    const { brain } = await genReviewBrain({
      choice: slugTwin,
      creds: input.creds,
      brains: input.brains,
    });
    return brain;
  } catch (error) {
    if (error instanceof BadRequestError) return null;
    throw error;
  }
};
