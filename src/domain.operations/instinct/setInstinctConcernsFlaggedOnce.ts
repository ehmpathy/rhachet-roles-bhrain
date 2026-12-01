import { asInstinctClaimMarkerPath } from './asInstinctClaimMarkerPath';
import { asInstinctConcernsByFreshness } from './asInstinctConcernsByFreshness';
import { genOneInstinctClaimMarker } from './genOneInstinctClaimMarker';
import type { InstinctConcerns } from './INSTINCT_CONCERNS_SCHEMA';
import { withInstinctClaimMarkerHold } from './withInstinctClaimMarkerHold';

/**
 * .what = split the concerns into those whose claim was never flagged this session (now marked),
 *         and those flagged before, whose claim is still unbacked
 * .why = the loop guard: at most one flag per claim, so a flag never opens a chain of turns. the
 *        held-back half is a flag the seat left unanswered, so the caller records it as the miss
 *
 * .note = a findsert per claim: a marker found means flagged before; else it is written. the
 *         check and the write run under one short hold per marker (withInstinctClaimMarkerHold),
 *         so two instincts that flag one claim in the same stop speak once, never twice
 * .note = the marker holds the instinct slug that spoke first, for a human who reads why a
 *         claim stayed quiet
 */
export const setInstinctConcernsFlaggedOnce = async (input: {
  repoRoot: string;
  transcriptPath: string;
  slug: string;
  concerns: InstinctConcerns['concerns'];

  /**
   * .what = the ask's own key, so a retry of one ask reads its own marks as fresh; null by hand
   */
  askKey: string | null;
}): Promise<{
  concernsFresh: InstinctConcerns['concerns'];
  concernsUnanswered: InstinctConcerns['concerns'];
}> => {
  const marked = await Promise.all(
    input.concerns.map(async (concern) => {
      const marker = asInstinctClaimMarkerPath({
        repoRoot: input.repoRoot,
        transcriptPath: input.transcriptPath,
        claim: concern.claim,
      });
      return withInstinctClaimMarkerHold(
        { repoRoot: input.repoRoot, marker },
        async () => {
          const { isFresh } = await genOneInstinctClaimMarker({
            marker,
            slug: input.slug,
            askKey: input.askKey,
          });
          return { concern, isFresh };
        },
      );
    }),
  );
  return asInstinctConcernsByFreshness({ marked });
};
