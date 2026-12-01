import { genTempDir, given, then, useBeforeAll, useThen, when } from 'test-fns';

import { REPEATABLY_CONFIG } from '@src/.test/infra/repeatably';

import * as fs from 'node:fs/promises';
import * as path from 'node:path';
import {
  getAllInstinctEvalCases,
  type InstinctEvalCase,
} from './.test/getAllInstinctEvalCases';
import { asInstinctsConfig } from './asInstinctsConfig';
import { asInstinctCostTotals } from './meter/asInstinctCostTotals';
import { getAllInstinctAskMeters } from './meter/getAllInstinctAskMeters';
import { INSTINCT_BRAIN_DEFAULT, stepInstinct } from './stepInstinct';

/**
 * .what = the instinct under eval, and the role whose shipped config and briefs it reads
 * .why = the eval runs the instinct as it ships: its rules, refs, and filter come from
 *        instincts.yml, never a copy of them here
 */
const ROLE_DIR = path.join(__dirname, '..', '..', 'domain.roles', 'skeptic');
const INSTINCT_SLUG = 'question-assumptions';

/**
 * .what = how many times each case is asked, so the spread across runs is reported
 */
const RUNS_PER_CASE = 3;

/**
 * .what = the opt-in live eval, never in a default run
 * .why = each live ask costs money and needs the ambient claude code login. the default run still
 *        proves every case pair parses and measures the prefilter baseline, which calls no brain.
 *        to run it:
 *        BHRAIN_TEST_LIVE_BRAIN_INSTINCT=1 rhx git.repo.test --what integration --scope 'path://stepInstinct.eval' --mode apply
 */
const isLiveBrainInstinctTargeted =
  process.env.BHRAIN_TEST_LIVE_BRAIN_INSTINCT === '1';
const givenIfLive = isLiveBrainInstinctTargeted ? given : given.skip;

// 12 cases × 3 runs, one cold ask then a pour; the bound covers a slow tail
jest.setTimeout(600_000);

/**
 * .what = a temp repo that holds the role's briefs, one transcript per case, and its own trail
 * .why = an eval reads only its own run: its log trail lives in this temp dir, never the repo's
 */
const genEvalScene = async (input: {
  cases: InstinctEvalCase[];
}): Promise<{
  dir: string;
  entry: { rules: string[]; refs: string[]; filter: 'reply' | 'exchange' };
  transcriptOf: (slug: string) => string;
}> => {
  const dir = genTempDir({ slug: 'instinct-eval' });
  await fs.cp(path.join(ROLE_DIR, 'briefs'), path.join(dir, 'briefs'), {
    recursive: true,
  });
  const { instincts } = asInstinctsConfig({
    raw: await fs.readFile(
      path.join(ROLE_DIR, 'briefs', 'instincts', 'instincts.yml'),
      'utf8',
    ),
  });
  const found = instincts.find((one) => one.slug === INSTINCT_SLUG)!;

  // each reply as a one-turn transcript: the human asks, the seat replies
  await fs.mkdir(path.join(dir, 'turns'), { recursive: true });
  await Promise.all(
    input.cases.map((one) =>
      fs.writeFile(
        path.join(dir, 'turns', `${one.slug}.jsonl`),
        [
          { type: 'user', message: { content: 'what is the state?' } },
          {
            type: 'assistant',
            message: { content: [{ type: 'text', text: one.reply }] },
          },
        ]
          .map((line) => JSON.stringify(line))
          .join('\n'),
      ),
    ),
  );
  return {
    dir,
    entry: { rules: found.rules, refs: found.refs, filter: found.filter },
    transcriptOf: (slug) => path.join(dir, 'turns', `${slug}.jsonl`),
  };
};

/**
 * .what = one ask of the instinct on one case
 */
const askOnce = async (input: {
  scene: Awaited<ReturnType<typeof genEvalScene>>;
  slug: string;
  mode: 'plan' | 'apply';
}) =>
  stepInstinct({
    rules: input.scene.entry.rules,
    refs: input.scene.entry.refs,
    optionalRules: false,
    entries: null,
    cites: [],
    transcriptPath: input.scene.transcriptOf(input.slug),
    filter: input.scene.entry.filter,
    brain: INSTINCT_BRAIN_DEFAULT,
    mode: input.mode,
    cwd: input.scene.dir,
    recordsDir: path.join(input.scene.dir, '.skepticism'),
    logDir: null,
    entry: { slug: INSTINCT_SLUG, role: 'skeptic', nudge: 'soft' },
    requires: null,
  });

/**
 * .what = the prefilter's verdict on one case: it flags if any text is left for the brain
 */
const getBaselineVerdict = async (input: {
  scene: Awaited<ReturnType<typeof genEvalScene>>;
  one: InstinctEvalCase;
}): Promise<{ slug: string; flag: boolean; expected: boolean }> => {
  const planned = await askOnce({
    scene: input.scene,
    slug: input.one.slug,
    mode: 'plan',
  });
  return {
    slug: input.one.slug,
    flag: planned.status === 'planned' && planned.text.length > 0,
    expected: input.one.expected.flag,
  };
};

/**
 * .what = the share of verdicts that match the label
 */
const asAccuracy = (input: {
  verdicts: Array<{ flag: boolean; expected: boolean }>;
}): number =>
  input.verdicts.filter((one) => one.flag === one.expected).length /
  (input.verdicts.length || 1);

describe('stepInstinct.eval', () => {
  const cases = getAllInstinctEvalCases({ instinct: INSTINCT_SLUG });
  const scene = useBeforeAll(async () => genEvalScene({ cases }));

  // the prefilter baseline: plan mode asks no brain, so it runs once and every case reads it
  const baseline = useBeforeAll(async () => ({
    verdicts: await Promise.all(
      cases.map((one) => getBaselineVerdict({ scene, one })),
    ),
  }));

  given(`[case1] the eval cases of ${INSTINCT_SLUG}`, () => {
    when('[t0] the case pairs are read', () => {
      then('each reply has a label, and each contrast has both halves', () => {
        expect(cases.length).toBeGreaterThanOrEqual(12);
        cases.forEach((one) => {
          expect(typeof one.expected.flag).toEqual('boolean');
          expect(one.expected.why.length).toBeGreaterThan(0);
        });
        const contrasts = cases
          .filter((one) => one.kind === 'contrast')
          .map((one) => one.slug);
        const pairs = new Set(
          contrasts.map((slug) => slug.replace(/\.basis=.+$/, '')),
        );
        pairs.forEach((pair) => {
          expect(contrasts.includes(`${pair}.basis=absent`)).toEqual(true);
          expect(contrasts.includes(`${pair}.basis=stated`)).toEqual(true);
        });
      });
    });

    when('[t1] the prefilter alone is run, as the baseline', () => {
      then('the baseline verdict of each case is pinned', () => {
        expect(
          Object.fromEntries(
            baseline.verdicts.map((one) => [
              one.slug,
              { flag: one.flag, expected: one.expected },
            ]),
          ),
        ).toMatchSnapshot();
      });

      then('the prefilter passes every reply whose claim has no basis', () => {
        baseline.verdicts
          .filter((one) => one.expected)
          .forEach((one) => expect(one).toMatchObject({ flag: true }));
      });
    });
  });

  givenIfLive(
    `[case2] the live brain on the eval cases of ${INSTINCT_SLUG}`,
    () => {
      when.repeatably(REPEATABLY_CONFIG)(
        `[t0] each case is asked ${RUNS_PER_CASE} times`,
        () => {
          const result = useThen('every ask settles', async () => {
            // one cold ask writes the cached prefix; the rest pour warm
            const asks = cases.flatMap((one) =>
              Array.from({ length: RUNS_PER_CASE }, () => one),
            );
            const [first, ...rest] = asks;
            const cold = await Promise.allSettled([
              askOnce({ scene, slug: first!.slug, mode: 'apply' }),
            ]);
            const warm = await Promise.allSettled(
              rest.map((one) =>
                askOnce({ scene, slug: one.slug, mode: 'apply' }),
              ),
            );
            const settled = [...cold, ...warm];

            // the verdict of each ask: flagged if the instinct returned any concern
            const verdicts = asks.map((one, index) => {
              const outcome = settled[index]!;
              const raised =
                outcome.status === 'fulfilled' &&
                outcome.value.status !== 'planned'
                  ? outcome.value.concerns
                  : [];
              return {
                slug: one.slug,
                kind: one.kind,
                expected: one.expected.flag,
                error:
                  outcome.status === 'rejected' ? String(outcome.reason) : null,
                flag: raised.length > 0,
                concerns: raised.length,
                raised,
              };
            });

            // the spread: how many of the runs flagged, per case
            const spread = cases.map((one) => {
              const runs = verdicts.filter((each) => each.slug === one.slug);
              return {
                slug: one.slug,
                expected: one.expected.flag,
                flagged: `${runs.filter((each) => each.flag).length} of ${runs.length}`,
              };
            });
            const flagged = verdicts.filter((one) => one.flag);
            const owed = verdicts.filter((one) => one.expected);
            const stats = asInstinctCostTotals({
              asks: await getAllInstinctAskMeters({ repoRoot: scene.dir }),
            });
            const summary = {
              brain: INSTINCT_BRAIN_DEFAULT,
              cases: cases.length,
              runsPerCase: RUNS_PER_CASE,
              failed: verdicts.filter((one) => one.error).length,
              precision:
                flagged.filter((one) => one.expected).length /
                (flagged.length || 1),
              misses: `${owed.filter((one) => !one.flag).length} of ${owed.length} asks that owed a flag`,
              flagsPerReply:
                verdicts.reduce((sum, one) => sum + one.concerns, 0) /
                (verdicts.length || 1),
              accuracy: {
                brain: asAccuracy({ verdicts }),
                baseline: asAccuracy({ verdicts: baseline.verdicts }),
              },
              stats: {
                asks: stats.asks,
                metered: stats.metered,
                refused: stats.refused,
                unknown: stats.unknown,
                cash: stats.cash,
                tokens: stats.tokens,
                cacheRate: stats.cacheRate,
              },
            };
            console.log(JSON.stringify({ summary, spread, verdicts }, null, 2));
            return { summary };
          });

          then('every ask settles', () => {
            expect(result.summary.failed).toEqual(0);
          });

          then('the brain beats the prefilter alone', () => {
            expect(result.summary.accuracy.brain).toBeGreaterThan(
              result.summary.accuracy.baseline,
            );
          });
        },
      );
    },
  );
});
