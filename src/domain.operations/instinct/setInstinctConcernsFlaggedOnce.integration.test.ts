import { genTempDir, given, then, useBeforeAll, useThen, when } from 'test-fns';

import { asInstinctAskKey } from './daemon/asInstinctAskKey';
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
            askKey: null,
          });
          const again = await setInstinctConcernsFlaggedOnce({
            repoRoot: scene.repoRoot,
            transcriptPath: '/sessions/a.jsonl',
            slug: 'question-solutions',
            concerns: [
              { ...CONCERN_TOKEN, claim: ' The token expired. ' },
              CONCERN_CACHE,
            ],
            askKey: null,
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
              askKey: null,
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
          askKey: null,
        }),
      );

      then('it speaks: the guard is per session', async () => {
        expect(result.concernsFresh).toEqual([CONCERN_TOKEN]);
      });
    });
  });

  given(
    '[case2] a daemon ask whose verdict never landed, asked again over the same range',
    () => {
      const scene = useBeforeAll(async () => ({
        repoRoot: genTempDir({ slug: 'instinct-flagged-once-retry' }),
      }));

      when('[t0] the same ask flags the claim twice', () => {
        const outcome = useThen('it settles', async () => {
          const ask = {
            repoRoot: scene.repoRoot,
            transcriptPath: '/sessions/d.jsonl',
            slug: 'question-assumptions',
            concerns: [CONCERN_TOKEN],
            askKey: 'sess-d:0-120',
          };
          const first = await setInstinctConcernsFlaggedOnce(ask);
          const retry = await setInstinctConcernsFlaggedOnce(ask);
          return { first, retry };
        });

        then(
          'the retry still speaks: its own marks never hide its verdict',
          async () => {
            expect(outcome.first.concernsFresh).toEqual([CONCERN_TOKEN]);
            expect(outcome.retry).toEqual({
              concernsFresh: [CONCERN_TOKEN],
              concernsUnanswered: [],
            });
          },
        );
      });

      when('[t1] a later range flags the same claim', () => {
        const result = useThen('it settles', async () =>
          setInstinctConcernsFlaggedOnce({
            repoRoot: scene.repoRoot,
            transcriptPath: '/sessions/d.jsonl',
            slug: 'question-assumptions',
            concerns: [CONCERN_TOKEN],
            askKey: 'sess-d:120-400',
          }),
        );

        then(
          'it is held as unanswered: one flag per claim still holds',
          async () => {
            expect(result).toEqual({
              concernsFresh: [],
              concernsUnanswered: [CONCERN_TOKEN],
            });
          },
        );
      });
    },
  );

  given(
    '[case3] a daemon ask whose verdict never landed, asked again once its open turn grew',
    () => {
      const scene = useBeforeAll(async () => ({
        repoRoot: genTempDir({ slug: 'instinct-flagged-once-grown' }),
      }));

      // the cursor holds at 0 until a verdict lands, so the retry reads from 0 to a later end
      when('[t0] the retry reads from the same offset to a later end', () => {
        const outcome = useThen('it settles', async () => {
          const ask = {
            repoRoot: scene.repoRoot,
            transcriptPath: '/sessions/e.jsonl',
            slug: 'question-assumptions',
            concerns: [CONCERN_TOKEN],
          };
          const first = await setInstinctConcernsFlaggedOnce({
            ...ask,
            askKey: asInstinctAskKey({
              sessionKey: 'sess-e',
              range: { from: 0, to: 120 },
            }),
          });
          const retry = await setInstinctConcernsFlaggedOnce({
            ...ask,
            askKey: asInstinctAskKey({
              sessionKey: 'sess-e',
              range: { from: 0, to: 200 },
            }),
          });
          return { first, retry };
        });

        then(
          'the retry still speaks: a grown range is the same ask, not a flag the seat ignored',
          async () => {
            expect(outcome.first.concernsFresh).toEqual([CONCERN_TOKEN]);
            expect(outcome.retry).toEqual({
              concernsFresh: [CONCERN_TOKEN],
              concernsUnanswered: [],
            });
          },
        );
      });

      when('[t1] an ask from a cursor that moved flags the same claim', () => {
        const result = useThen('it settles', async () =>
          setInstinctConcernsFlaggedOnce({
            repoRoot: scene.repoRoot,
            transcriptPath: '/sessions/e.jsonl',
            slug: 'question-assumptions',
            concerns: [CONCERN_TOKEN],
            askKey: asInstinctAskKey({
              sessionKey: 'sess-e',
              range: { from: 200, to: 400 },
            }),
          }),
        );

        then(
          'it is held as unanswered: one flag per claim still holds',
          async () => {
            expect(result).toEqual({
              concernsFresh: [],
              concernsUnanswered: [CONCERN_TOKEN],
            });
          },
        );
      });
    },
  );
});
