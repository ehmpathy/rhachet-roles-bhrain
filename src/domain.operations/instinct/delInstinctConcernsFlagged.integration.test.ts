import { genTempDir, given, then, useBeforeAll, useThen, when } from 'test-fns';

import { delInstinctConcernsFlagged } from './delInstinctConcernsFlagged';
import { setInstinctConcernsFlaggedOnce } from './setInstinctConcernsFlaggedOnce';

const CONCERN = {
  claim: 'it deploys to prep (record: stage-is-prep)',
  concern: 'record "stage-is-prep" is absent',
};

describe('delInstinctConcernsFlagged', () => {
  given('[case1] a claim flagged, whose say never landed', () => {
    const scene = useBeforeAll(async () => ({
      repoRoot: genTempDir({ slug: 'instinct-flag-released' }),
      transcriptPath: '/sessions/a.jsonl',
    }));

    when('[t0] its marker is released, and the next stop flags it', () => {
      const outcome = useThen('it settles', async () => {
        await setInstinctConcernsFlaggedOnce({
          ...scene,
          slug: 'question-assumptions',
          concerns: [CONCERN],
        });
        const released = await delInstinctConcernsFlagged({
          ...scene,
          concerns: [CONCERN],
        });
        const next = await setInstinctConcernsFlaggedOnce({
          ...scene,
          slug: 'question-assumptions',
          concerns: [CONCERN],
        });
        return { released, next };
      });

      then('the claim is fresh again, never held as unanswered', async () => {
        expect(outcome.released).toEqual({ released: 1 });
        expect(outcome.next).toEqual({
          concernsFresh: [CONCERN],
          concernsUnanswered: [],
        });
      });
    });

    when('[t1] a marker never written is released', () => {
      const outcome = useThen('it settles', async () =>
        delInstinctConcernsFlagged({
          ...scene,
          concerns: [{ claim: 'never flagged', concern: 'none' }],
        }),
      );

      then('it is no fault', async () => {
        expect(outcome).toEqual({ released: 1 });
      });
    });
  });
});
