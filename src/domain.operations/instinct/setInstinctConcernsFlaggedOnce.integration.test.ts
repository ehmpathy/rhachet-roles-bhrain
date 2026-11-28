import { genTempDir, given, then, useBeforeAll, useThen, when } from 'test-fns';

import { setInstinctConcernsFlaggedOnce } from './setInstinctConcernsFlaggedOnce';

const CONCERN_TOKEN = {
  claim: 'the token expired.',
  concern: 'no read shows the expiry',
};
const CONCERN_CACHE = {
  claim: 'the cache is warm.',
  concern: 'no hit rate named',
};

describe('setInstinctConcernsFlaggedOnce', () => {
  given('[case1] one session, two turns', () => {
    const scene = useBeforeAll(async () => ({
      repoRoot: genTempDir({ slug: 'instinct-flagged-once' }),
    }));

    when(
      '[t0] the first turn flags one claim, the next turn flags it again',
      () => {
        const outcome = useThen('it settles', async () => {
          const first = await setInstinctConcernsFlaggedOnce({
            repoRoot: scene.repoRoot,
            transcriptPath: '/sessions/a.jsonl',
            slug: 'question-assumptions',
            concerns: [CONCERN_TOKEN],
          });
          const again = await setInstinctConcernsFlaggedOnce({
            repoRoot: scene.repoRoot,
            transcriptPath: '/sessions/a.jsonl',
            slug: 'question-solutions',
            concerns: [
              { ...CONCERN_TOKEN, claim: ' The token expired. ' },
              CONCERN_CACHE,
            ],
          });
          return { first, again };
        });

        then(
          'the claim speaks once, a new claim still speaks, and the repeat is held as unanswered',
          async () => {
            expect(outcome.first).toEqual({
              concernsFresh: [CONCERN_TOKEN],
              concernsUnanswered: [],
            });
            expect(outcome.again).toEqual({
              concernsFresh: [CONCERN_CACHE],
              concernsUnanswered: [
                { ...CONCERN_TOKEN, claim: ' The token expired. ' },
              ],
            });
          },
        );
      },
    );

    when('[t1] five instincts flag one claim in the same instant', () => {
      const outcome = useThen('it settles', async () => ({
        results: await Promise.all(
          ['a', 'b', 'c', 'd', 'e'].map((slug) =>
            setInstinctConcernsFlaggedOnce({
              repoRoot: scene.repoRoot,
              transcriptPath: '/sessions/c.jsonl',
              slug,
              concerns: [CONCERN_CACHE],
            }),
          ),
        ),
      }));

      then('the claim speaks once, never once per instinct', async () => {
        const spoke = outcome.results.filter(
          (result) => result.concernsFresh.length > 0,
        );
        expect(spoke).toHaveLength(1);
      });
    });

    when('[t2] a new session flags the same claim', () => {
      const result = useThen('it settles', async () =>
        setInstinctConcernsFlaggedOnce({
          repoRoot: scene.repoRoot,
          transcriptPath: '/sessions/b.jsonl',
          slug: 'question-assumptions',
          concerns: [CONCERN_TOKEN],
        }),
      );

      then('it speaks: the guard is per session', async () => {
        expect(result.concernsFresh).toEqual([CONCERN_TOKEN]);
      });
    });
  });
});
