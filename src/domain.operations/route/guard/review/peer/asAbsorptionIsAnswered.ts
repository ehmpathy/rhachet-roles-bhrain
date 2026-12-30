import { ConstraintError } from 'helpful-errors';

import { PROOF_KEYS_OF_CONCERN } from '@src/domain.operations/route/proof/asProofAnswer';
import { asTreeLeaves } from '@src/infra/cli/asTreeLeaves';

import { asRouteStoneAbsorbCommand } from './asRouteStoneAbsorbCommand';
import { asRouteStoneStanceCommand } from './asRouteStoneStanceCommand';
import type { RouteGuardReviewPeerFeedbackUnabsorbed } from './getOneRouteGuardReviewPeerFeedbackAbsorptionStatus';

/**
 * .what = the section of a `.taken` that answers one concern, line by line, for a driver to fill in
 */
const SECTION_LINES_OWED = [
  '## blocker.1',
  '[REPAIR] <what you changed>, or [REFUTE] <why it is not real, or not ours>',
  ...PROOF_KEYS_OF_CONCERN.map((key) => `- ${key}: <yes or no, and why>`),
];

/**
 * .what = R1 — refuses an absorption on a lane whose feedback is unanswered
 * .why = the wish's boundary: *"a dispute is a verdict on the disagreement; it does not
 *        discharge the duty to answer each point."* so the two gates are ORDERED rather than
 *        merged — answer first, then absorb each concern you answered.
 *
 * 🔴 it is a DIFFERENT class from R2, and the two must not share a message. both refuse an
 *    absorption move; they refuse it for opposite reasons — *"you owe an answer"* against *"no
 *    verdict stands to answer"* — and a driver who reads one message for both takes the wrong
 *    next step (case=3 [t3]).
 *
 * .note = the refusal names the blocker count AND the exact `.taken` path, both of which the
 *         feedbackUnabsorbed record already carries. the path is printed IN FULL, hash and all:
 *         the driver copies it rather than derives it, so any elision becomes a refusal they
 *         cannot act on.
 */
export const asAbsorptionIsAnswered = (input: {
  stone: string;
  slug: string;
  feedbackUnabsorbed: RouteGuardReviewPeerFeedbackUnabsorbed[];
}): void => {
  const owed = input.feedbackUnabsorbed.find((one) => one.slug === input.slug);
  if (!owed) return;

  // the subject and its verb agree, so a one-blocker refusal does not read as broken
  // english at the exact moment a driver is already stuck (r10 b3, caught by its snapshot)
  const isPlural = !owed.unreadable && owed.blockers !== 1;
  const countLabel = owed.unreadable
    ? `an unreadable verdict (counted as 1 blocker)`
    : `${owed.blockers} blocker${isPlural ? 's' : ''}`;

  // the taught commands, from the composers that own their flag grammar
  const concede = asRouteStoneStanceCommand({
    stone: input.stone,
    as: 'conceded',
    with: input.slug,
    about: '<concern>',
  });
  const dispute = asRouteStoneStanceCommand({
    stone: input.stone,
    as: 'disputed',
    with: input.slug,
    about: '<concern>',
    why: '<fulcrum-path>',
  });
  const absorb = asRouteStoneAbsorbCommand({
    stone: input.stone,
    that: input.slug,
  });

  throw new ConstraintError(
    [
      `answer ${input.slug} before you absorb it`,
      ``,
      `${countLabel} ${isPlural ? 'stand' : 'stands'} with no .taken.by_self.${input.slug}`,
      ``,
      // 🔴 the composition gate (define.invariant.review.peer.absorb) now refuses step 2
      // until EVERY concern of the given carries a disposition — so a sequence that
      // jumped straight from the .taken to `--as absorbed` taught a command that was
      // itself refused, with no next step named (r009 nitpick.1, i005). the middle step
      // is owed, even though the exact concerns cannot be enumerated here (this refusal
      // fires BEFORE the given is re-read, so only the blocker count is known)
      `answer first, then dispose each concern, then absorb:`,
      `  1. write ${owed.pathTaken}`,
      // the form a concession is read from, drawn line by line, so the first refusal never
      // teaches a shape the second one refuses
      `     └─ with one section per concern, such as`,
      ...asTreeLeaves({ leaves: SECTION_LINES_OWED }).map(
        (line) => `        ${line}`,
      ),
      `  2. once per concern — ${countLabel}:`,
      // 🔴 --severity is MANDATORY on a concede and --why is MANDATORY on a dispute
      //    (setStoneAsConcernAbsorbed refuses either without it). this is the FIRST
      //    surface a driver meets on a rejected lane, so the taught command must not
      //    be one the boundary itself refuses (r009 blocker.1, i009)
      `     ├─ concede it, where it is real, and ours`,
      `     │  └─ ${concede.head} \\`,
      `     │       ${concede.flags}`,
      `     └─ or dispute it, where it is not real, or not ours`,
      `        └─ ${dispute.head} \\`,
      `             ${dispute.flags}`,
      `  3. ${absorb.command}`,
    ].join('\n'),
  );
};
