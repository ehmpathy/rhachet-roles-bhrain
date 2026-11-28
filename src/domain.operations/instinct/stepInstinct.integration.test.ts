import { getError, given, then, useBeforeAll, when } from 'test-fns';

import { REPEATABLY_CONFIG } from '@src/.test/infra/repeatably';

import * as fs from 'node:fs/promises';
import * as os from 'node:os';
import * as path from 'node:path';
import { stepInstinct } from './stepInstinct';

/**
 * .what = the case files: each turn is a pair a pr diff renders whole
 *         - `case=<slug>.input.given.jsonl` the transcript of one turn, a tool call included
 *         - `case=<slug>.output.expected.md` the text the instinct must judge after the filter
 *           and the prefilter; an empty file means the brain is never asked
 */
const ASSETS = path.join(__dirname, '.test', 'assets');
const asCaseGiven = (input: { slug: string }): string =>
  path.join(ASSETS, 'turns', `case=${input.slug}.input.given.jsonl`);
const getCaseExpected = async (input: { slug: string }): Promise<string> =>
  (
    await fs.readFile(
      path.join(ASSETS, 'turns', `case=${input.slug}.output.expected.md`),
      'utf8',
    )
  ).trim();

/**
 * .what = the opt-in live ask, never in a default run
 * .why = a live brain call costs money and needs the ambient claude code login; the default run
 *        covers every path short of the brain. to run it:
 *        BHRAIN_TEST_LIVE_BRAIN_INSTINCT=1 rhx git.repo.test --what integration --scope 'path://stepInstinct' --mode apply
 */
const isLiveBrainInstinctTargeted =
  process.env.BHRAIN_TEST_LIVE_BRAIN_INSTINCT === '1';
const givenIfLive = isLiveBrainInstinctTargeted ? given : given.skip;

// a live haiku ask returns in seconds; the bound covers a cold cli start
jest.setTimeout(120_000);

describe('stepInstinct', () => {
  const scene = useBeforeAll(async () => {
    // a temp cwd, so the rules glob and the log trail stay out of the repo
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'instinct-'));
    await fs.cp(path.join(ASSETS, 'rules'), path.join(dir, 'rules'), {
      recursive: true,
    });
    return { dir };
  });

  given('[case1] a turn with one unbacked and one backed line', () => {
    when('[t0] the instinct runs in plan mode', () => {
      then('it shows only the unbacked line, and calls no brain', async () => {
        const result = await stepInstinct({
          rules: ['rules/*.md'],
          refs: [],
          optionalRules: false,
          transcriptPath: asCaseGiven({ slug: 'one-unbacked-one-backed' }),
          filter: 'reply',
          brain: 'claude/code/haiku',
          mode: 'plan',
          cwd: scene.dir,
          recordsDir: path.join(scene.dir, '.skepticism'),
          logDir: null,
          entry: null,
          requires: null,
        });
        expect(result.status).toEqual('planned');
        if (result.status !== 'planned') return;
        expect(result.text).toEqual(
          await getCaseExpected({ slug: 'one-unbacked-one-backed' }),
        );
        expect(result.text).not.toContain('quota exceeded');
        expect(result.rules).toHaveLength(1);
      });
    });

    when(
      '[t1] a question instinct runs on it, and the turn holds no question',
      () => {
        then(
          'it skips the brain, says why, and leaves the skip in the trail',
          async () => {
            // the turn holds an unbacked claim, so absent the gate this ask would reach the brain
            const result = await stepInstinct({
              rules: ['rules/*.md'],
              refs: [],
              optionalRules: false,
              transcriptPath: asCaseGiven({ slug: 'one-unbacked-one-backed' }),
              filter: 'reply',
              brain: 'claude/code/haiku',
              mode: 'apply',
              cwd: scene.dir,
              recordsDir: path.join(scene.dir, '.skepticism'),
              logDir: null,
              entry: null,
              requires: 'question',
            });
            expect(result).toMatchObject({
              status: 'skipped',
              reason: 'no question in the turn',
            });
            if (result.status !== 'skipped' || !result.logDir) return;
            const skipped = JSON.parse(
              await fs.readFile(
                path.join(result.logDir, 'output.skipped.json'),
                'utf8',
              ),
            );
            expect(skipped.reason).toEqual('no question in the turn');
          },
        );
      },
    );

    when(
      '[t2] the instinct runs in apply mode on an unregistered brain',
      () => {
        then(
          'it rethrows the fault, and leaves output.fault.json in its trail',
          async () => {
            const error = await getError(
              stepInstinct({
                rules: ['rules/*.md'],
                refs: [],
                optionalRules: false,
                transcriptPath: asCaseGiven({
                  slug: 'one-unbacked-one-backed',
                }),
                filter: 'reply',
                brain: 'nope/absent',
                mode: 'apply',
                cwd: scene.dir,
                recordsDir: path.join(scene.dir, '.skepticism'),
                logDir: null,
                entry: null,
                requires: null,
              }),
            );
            expect(error.constructor.name).toEqual('ConstraintError');

            // the newest ask dir under the temp cwd holds the fault record
            const logRoot = path.join(scene.dir, '.log', 'bhrain', 'instinct');
            const dirs = (await fs.readdir(logRoot)).sort();
            const fault = JSON.parse(
              await fs.readFile(
                path.join(logRoot, dirs[dirs.length - 1]!, 'output.fault.json'),
                'utf8',
              ),
            );
            expect(fault.class).toEqual('ConstraintError');
            expect(fault.headline).toContain('not registered');
          },
        );
      },
    );

    when(
      '[t3] a turn cites an absent record, and the brain then faults',
      () => {
        then(
          'the free contradiction still returns, and the brain fault keeps its record',
          async () => {
            // the cite names a record no `.skepticism/` holds; the brain is unregistered, so it faults
            const transcriptPath = path.join(scene.dir, 'cites-absent.jsonl');
            await fs.writeFile(
              transcriptPath,
              [
                { type: 'user', message: { content: 'which stage?' } },
                {
                  type: 'assistant',
                  message: {
                    content: [
                      {
                        type: 'text',
                        text: 'the stage is prep (record: stage-is-prep).\nthe token expired.',
                      },
                    ],
                  },
                },
              ]
                .map((entry) => JSON.stringify(entry))
                .join('\n'),
            );
            const logDir = path.join(scene.dir, '.log', 'case1-t3');
            const result = await stepInstinct({
              rules: ['rules/*.md'],
              refs: [],
              optionalRules: false,
              transcriptPath,
              filter: 'reply',
              brain: 'nope/absent',
              mode: 'apply',
              cwd: scene.dir,
              recordsDir: path.join(scene.dir, '.skepticism'),
              logDir,
              entry: null,
              requires: null,
            });
            expect(result.status).toEqual('asked');
            if (result.status !== 'asked') return;
            expect(result.contradictions).toHaveLength(1);
            expect(result.concerns).toEqual(result.contradictions);
            expect(result.contradictions[0]!.claim).toContain('stage-is-prep');
            const fault = JSON.parse(
              await fs.readFile(path.join(logDir, 'output.fault.json'), 'utf8'),
            );
            expect(fault.headline).toContain('not registered');
          },
        );
      },
    );
  });

  given(
    '[case1a] a turn where an instinct nudge was said into the seat mid-turn',
    () => {
      when('[t0] an exchange instinct runs on it in plan mode', () => {
        then(
          'the peer is the human who asked, never the nudge, and both replies are judged',
          async () => {
            const result = await stepInstinct({
              rules: ['rules/*.md'],
              refs: [],
              optionalRules: false,
              transcriptPath: asCaseGiven({ slug: 'nudge-opened-turn' }),
              filter: 'exchange',
              brain: 'claude/code/haiku',
              mode: 'plan',
              cwd: scene.dir,
              recordsDir: path.join(scene.dir, '.skepticism'),
              logDir: null,
              entry: null,
              requires: null,
            });
            expect(result.status).toEqual('planned');
            if (result.status !== 'planned') return;
            expect(result.text).toEqual(
              await getCaseExpected({ slug: 'nudge-opened-turn' }),
            );
            expect(result.text).not.toContain('🫧');
          },
        );
      });
    },
  );

  given(
    '[case1b] a turn where the seat asks, and the peer asked naught',
    () => {
      when('[t0] the peer question instinct runs on it, via exchange', () => {
        then(
          'it skips the brain: a `?` in the seat reply is no question asked to the seat',
          async () => {
            const result = await stepInstinct({
              rules: ['rules/*.md'],
              refs: [],
              optionalRules: false,
              transcriptPath: asCaseGiven({ slug: 'seat-asks-peer-does-not' }),
              filter: 'exchange',
              brain: 'claude/code/haiku',
              mode: 'apply',
              cwd: scene.dir,
              recordsDir: path.join(scene.dir, '.skepticism'),
              logDir: null,
              entry: null,
              requires: 'question',
            });
            expect(result).toMatchObject({
              status: 'skipped',
              reason: 'no question in the turn',
            });
          },
        );
      });
    },
  );

  given('[case2] a turn whose every line names its basis', () => {
    when('[t0] the instinct runs', () => {
      then('it skips the brain with 0 concerns, and says why', async () => {
        const result = await stepInstinct({
          rules: ['rules/*.md'],
          refs: [],
          optionalRules: false,
          transcriptPath: asCaseGiven({ slug: 'every-line-backed' }),
          filter: 'reply',
          brain: 'claude/code/haiku',
          mode: 'apply',
          cwd: scene.dir,
          recordsDir: path.join(scene.dir, '.skepticism'),
          logDir: null,
          entry: null,
          requires: null,
        });
        expect(result).toMatchObject({
          status: 'skipped',
          reason: 'no unbacked text left after the prefilter',
          concerns: [],
        });
        expect(result.status === 'skipped' && result.logDir).toMatch(
          /\.log\/bhrain\/instinct\//,
        );
      });
    });
  });

  given('[case2c] a transcript whose last line was torn mid-write', () => {
    when('[t0] the instinct runs', () => {
      then(
        'it judges the turn before the torn line, and the trail counts the torn line',
        async () => {
          const result = await stepInstinct({
            rules: ['rules/*.md'],
            refs: [],
            optionalRules: false,
            transcriptPath: asCaseGiven({ slug: 'torn-tail-line' }),
            filter: 'reply',
            brain: 'claude/code/haiku',
            mode: 'apply',
            cwd: scene.dir,
            recordsDir: path.join(scene.dir, '.skepticism'),
            logDir: null,
            entry: null,
            requires: null,
          });
          expect(result).toMatchObject({
            status: 'skipped',
            reason: 'no unbacked text left after the prefilter',
          });
          if (result.status !== 'skipped' || !result.logDir) return;
          const args = JSON.parse(
            await fs.readFile(
              path.join(result.logDir, 'input.args.json'),
              'utf8',
            ),
          );
          expect(args.transcriptLinesTorn).toEqual(1);
        },
      );
    });
  });

  given(
    '[case2b] a turn whose one line cites a record that does not exist',
    () => {
      when('[t0] the instinct runs', () => {
        then(
          'the prefilter drops the line, and the record check still flags it, with no brain',
          async () => {
            const result = await stepInstinct({
              rules: ['rules/*.md'],
              refs: [],
              optionalRules: false,
              transcriptPath: asCaseGiven({ slug: 'cites-an-absent-record' }),
              filter: 'reply',
              brain: 'claude/code/haiku',
              mode: 'apply',
              cwd: scene.dir,
              recordsDir: path.join(scene.dir, '.skepticism'),
              logDir: null,
              entry: null,
              requires: null,
            });
            expect(result.status).toEqual('skipped');
            expect(result.status !== 'planned' && result.concerns).toEqual([
              {
                claim: 'it deploys to prep (record: stage-is-prep)',
                concern:
                  'record "stage-is-prep" is absent; write it via rhx skepticism.record set, or mark the claim with a guess: marker',
              },
            ]);
          },
        );
      });
    },
  );

  given('[case3] rules that match no file', () => {
    when('[t0] the rules are declared optional', () => {
      then('it skips with 0 concerns', async () => {
        const result = await stepInstinct({
          rules: ['absent/*.md'],
          refs: [],
          optionalRules: true,
          transcriptPath: asCaseGiven({ slug: 'one-unbacked-one-backed' }),
          filter: 'reply',
          brain: 'claude/code/haiku',
          mode: 'apply',
          cwd: scene.dir,
          recordsDir: path.join(scene.dir, '.skepticism'),
          logDir: null,
          entry: null,
          requires: null,
        });
        expect(result.status).toEqual('skipped');
      });
    });

    when('[t1] the rules are required', () => {
      then('it fails loud with the fix', async () => {
        const error = await getError(
          stepInstinct({
            rules: ['absent/*.md'],
            refs: [],
            optionalRules: false,
            transcriptPath: asCaseGiven({ slug: 'one-unbacked-one-backed' }),
            filter: 'reply',
            brain: 'claude/code/haiku',
            mode: 'apply',
            cwd: scene.dir,
            recordsDir: path.join(scene.dir, '.skepticism'),
            logDir: null,
            entry: null,
            requires: null,
          }),
        );
        expect(error.message).toContain('no rules matched');
        expect(error.message).toContain('--optional rules');
      });
    });

    when('[t2] the rules are required, and the caller opened the trail', () => {
      then(
        'the fault before any ask still lands in output.fault.json, with its entry',
        async () => {
          const logDir = path.join(scene.dir, '.log', 'case3-t2');
          const entry = {
            slug: 'question-assumptions',
            role: 'skeptic',
            nudge: 'soft' as const,
          };
          await getError(
            stepInstinct({
              rules: ['absent/*.md'],
              refs: [],
              optionalRules: false,
              transcriptPath: asCaseGiven({ slug: 'one-unbacked-one-backed' }),
              filter: 'reply',
              brain: 'claude/code/haiku',
              mode: 'apply',
              cwd: scene.dir,
              recordsDir: null,
              logDir,
              entry,
              requires: null,
            }),
          );
          const fault = JSON.parse(
            await fs.readFile(path.join(logDir, 'output.fault.json'), 'utf8'),
          );
          expect(fault.class).toEqual('ConstraintError');
          expect(fault.headline).toContain('no rules matched');
          expect(fault.entry).toEqual(entry);
        },
      );
    });
  });

  given('[case4] an absent transcript', () => {
    when('[t0] the instinct runs', () => {
      then('it fails loud and names the path', async () => {
        const error = await getError(
          stepInstinct({
            rules: ['rules/*.md'],
            refs: [],
            optionalRules: false,
            transcriptPath: path.join(scene.dir, 'absent.jsonl'),
            filter: 'reply',
            brain: 'claude/code/haiku',
            mode: 'apply',
            cwd: scene.dir,
            recordsDir: path.join(scene.dir, '.skepticism'),
            logDir: null,
            entry: null,
            requires: null,
          }),
        );
        expect(error.message).toContain('the transcript cannot be read');
        expect(error.message).toContain('absent.jsonl');
      });
    });
  });

  givenIfLive('[case5] a live ask on the unbacked turn', () => {
    when.repeatably(REPEATABLY_CONFIG)(
      '[t0] the instinct runs on the cheap brain',
      () => {
        then('it returns the capped shape and writes its trail', async () => {
          const result = await stepInstinct({
            rules: ['rules/*.md'],
            refs: [],
            optionalRules: false,
            transcriptPath: asCaseGiven({ slug: 'one-unbacked-one-backed' }),
            filter: 'reply',
            brain: 'claude/code/haiku',
            mode: 'apply',
            cwd: scene.dir,
            recordsDir: path.join(scene.dir, '.skepticism'),
            logDir: null,
            entry: null,
            requires: null,
          });
          expect(result.status).toEqual('asked');
          if (result.status !== 'asked') return;
          expect(result.concerns.length).toBeLessThanOrEqual(3);
          const trail = await fs.readdir(result.logDir);
          expect(trail.sort()).toEqual([
            'input.args.json',
            'input.prompt.md',
            'metrics.realized.json',
            'output.response.json',
          ]);
        });
      },
    );
  });
});
