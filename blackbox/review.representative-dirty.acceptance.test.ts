import * as fs from 'fs/promises';
import * as path from 'path';
import { given, then, useThen, when } from 'test-fns';

import { DEFAULT_TEST_BRAIN_VIA_CLI } from '@src/.test/genTestBrainContext';
import { logOutputHead } from '@src/.test/logOutputHead';
import { RUN_BRAIN_TEST } from '@src/.test/utils/RUN_BRAIN_TEST';

import { asReviewMetricsExpectedBlock } from './.test/invokeReviewBySkill';
import {
  execAsync,
  genTempDirForRhachet,
  invokeReviewSkill,
} from './.test/invokeReviewSkill';

const ASSETS_DIR = path.join(__dirname, '.test/assets/codebase-mechanic');

/**
 * .what = config for probabilistic tests that invoke LLM brains
 * .why = LLM responses can timeout or vary; retry ensures CI stability
 *
 * @see .agent/repo=.this/role=any/briefs/rule.require.repeatable-for-llm-tests.md
 */
const REPEATABLE_CONFIG = {
  attempts: 3,
  criteria: process.env.CI ? 'SOME' : 'EVERY',
} as const;

describe('review.representative-dirty.acceptance', () => {
  // a live brain: runs only on BRAIN_LIVE=true (bulletin live-brain-tests-three-tiers)
  given.runIf(RUN_BRAIN_TEST)(
    '[case2] mechanic codebase with dirty code',
    () => {
      when.repeatably(REPEATABLE_CONFIG)(
        '[t0] review skill on dirty.ts with goal=representative',
        () => {
          const res = useThen('invoke review skill on dirty code', async () => {
            // clone fixture to temp dir with git initialized
            const tempDir = genTempDirForRhachet({
              slug: 'review-rep-dirty',
              clone: ASSETS_DIR,
            });
            const outputPath = path.join(
              tempDir,
              'review-representative-dirty.md',
            );

            // link the reviewer role via rhachet
            await execAsync('npx rhachet roles link --role reviewer', {
              cwd: tempDir,
            });

            // invoke skill
            const cli = await invokeReviewSkill({
              rules: 'rules/*.md',
              paths: 'src/dirty.ts',
              output: outputPath,
              focus: 'push',
              goal: 'representative',
              brain: DEFAULT_TEST_BRAIN_VIA_CLI,
              cwd: tempDir,
            });

            // read output
            const review = await fs.readFile(outputPath, 'utf-8');

            // log for visibility
            logOutputHead({
              label: 'review-representative-dirty.md',
              output: review,
            });

            return { cli, review };
          });

          then('cli completes successfully', async () => {
            expect(res.cli.stderr).not.toContain('Error');
          });

          then(
            'the metrics.expected block matches its snapshot (computed before the brain)',
            () => {
              // the scope tree and estimate are deterministic; the verdict summary is the brain's
              expect(
                asReviewMetricsExpectedBlock({ stdout: res.cli.stdout }),
              ).toMatchSnapshot();
            },
          );

          then('review is defined and non-empty', async () => {
            expect(res.review).toBeDefined();
            expect(res.review.length).toBeGreaterThan(0);
          });

          then('review detects function keyword violation', async () => {
            const reviewLower = res.review.toLowerCase();
            // a nonzero count — a clean `0 blockers` render must not satisfy this claim
            expect(res.review).toMatch(/# blocker\.\d+:/);
            // should mention function keyword or arrow-only rule
            expect(
              reviewLower.includes('function') ||
                reviewLower.includes('arrow') ||
                reviewLower.includes('keyword'),
            ).toBe(true);
          });

          then('review detects absent .what/.why headers', async () => {
            const reviewLower = res.review.toLowerCase();
            // should mention headers, comments, or what/why
            expect(
              reviewLower.includes('.what') ||
                reviewLower.includes('.why') ||
                reviewLower.includes('header') ||
                reviewLower.includes('comment'),
            ).toBe(true);
          });

          then('review includes file references', async () => {
            // should reference the reviewed file (line numbers are nice but not guaranteed)
            expect(res.review).toMatch(/dirty\.ts/);
          });
        },
      );
    },
  );
});
