import * as fs from 'fs';
import { getError, MalfunctionError } from 'helpful-errors';
import * as path from 'path';
import type { BrainChoice, BrainOutputMetrics, ContextBrain } from 'rhachet';
import { genBrainAtom } from 'rhachet-brains-openrouter';
import { genTempDir, given, then, useBeforeAll, when } from 'test-fns';

import { DEFAULT_TEST_BRAIN } from '@src/.test/genTestBrainContext';

import { ReviewBrainCallError } from './ReviewBrainCallError';
import { stepReview } from './stepReview';

/**
 * .mock = genBrainOfTwin
 * .why = the twin's ask rides the network, and the fake brain of each scene stands as its twin,
 *        so one ledger counts every ask of the lane
 * .real = genBrainOfTwin.integration.test.ts boots the real twin
 */
// .note = deliberate mutation, in a scoped zone: each scene sets the brain its twin answers with
const mockTwin: { brain: unknown; fault: Error | null } = {
  brain: null,
  fault: null,
};
jest.mock('@src/domain.operations/brain/genBrainOfTwin', () => ({
  genBrainOfTwin: async () => {
    if (mockTwin.fault) throw mockTwin.fault;
    return mockTwin.brain;
  },
}));

/**
 * .what = the answer of a host that does not think: no look, an empty verdict
 */
const ANSWER_LOOKLESS = { look: [], done: true, blockers: [], nitpicks: [] };

/**
 * .what = the answer of a host that looked: a look line per rule, and one nitpick
 */
const ANSWER_LOOKED = {
  look: ['rule.name-the-actor: read paddleOut.ts, one nitpick'],
  done: true,
  blockers: [],
  nitpicks: [
    {
      rule: 'rule.name-the-actor',
      title: 'name the actor',
      description: 'the wave was caught by whom?',
      locations: ['src/paddleOut.ts:1'],
      snippet: { lang: 'ts', code: 'export const paddleOut = 1;' },
    },
  ],
};

/**
 * .what = the answer of a host that looked and named no concern
 */
const ANSWER_LOOKED_CLEAN = {
  look: ['rule.name-the-actor: read paddleOut.ts, no concern'],
  done: true,
  blockers: [],
  nitpicks: [],
};

/**
 * .what = the metrics of an ask, at the given output tokens, and the thought a host reports
 */
const asMetrics = (input: { output: number; thought?: number }) =>
  ({
    size: {
      tokens: {
        input: 100,
        output: input.output,
        ...(input.thought === undefined ? {} : { thought: input.thought }),
        cache: { get: 0, set: 0 },
      },
      chars: { input: 400, output: 40, cache: { get: 0, set: 0 } },
    },
    cost: {
      time: { seconds: 1 },
      cash: {
        total: 'USD 0.02',
        deets: {
          input: 'USD 0.01',
          output: 'USD 0.01',
          cache: { get: 'USD 0.00', set: 'USD 0.00' },
        },
      },
    },
  }) as BrainOutputMetrics; // a plain literal of the declared shape; the class adds no field

/**
 * .what = a brain context whose first asks answer with no look, then answers with one
 *
 * .mock = the brain's `ask`, alone
 * .why = a lookless host cannot be summoned on demand: it is one provider's habit, sampled
 *        (PrimaLabs, 17 and 19 output tokens, bhuild #875). every other layer runs real
 * .real = the live brain contract is exercised by `stepReview.integration.test.ts`
 *
 * .note = deliberate mutation, in a scoped zone: `asks` counts each call via push
 */
const genBrainThatAnswersLookless = (input: {
  lookless: number;
  /** the asks, after the lookless ones, that look with an empty verdict and report 0 thought */
  thoughtless: number;
  /** the ask that thinks names no concern */
  answerClean?: boolean;
}): { brain: ContextBrain<BrainChoice>; asks: string[] } => {
  const atom = genBrainAtom({ slug: DEFAULT_TEST_BRAIN });
  const asks: string[] = [];
  const choice = {
    slug: atom.slug,
    spec: atom.spec,
    ask: async () => {
      asks.push(`ask-${asks.length + 1}`);
      if (asks.length <= input.lookless)
        return { output: ANSWER_LOOKLESS, metrics: asMetrics({ output: 17 }) };
      if (asks.length <= input.lookless + input.thoughtless)
        return {
          output: ANSWER_LOOKED_CLEAN,
          metrics: asMetrics({ output: 1106, thought: 0 }),
        };
      // a thinker that looked: it names a concern, or names none and reports its thought
      if (input.answerClean)
        return {
          output: ANSWER_LOOKED_CLEAN,
          metrics: asMetrics({ output: 1106, thought: 2603 }),
        };
      return { output: ANSWER_LOOKED, metrics: asMetrics({ output: 1106 }) };
    },
  };
  return {
    brain: { brain: { choice } } as unknown as ContextBrain<BrainChoice>, // a fake reads only slug, spec, and ask
    asks,
  };
};

/**
 * .what = writes a file, parents and all
 */
const setOneFile = (input: { at: string; text: string }): void => {
  fs.mkdirSync(path.dirname(input.at), { recursive: true });
  fs.writeFileSync(input.at, input.text, 'utf-8');
};

/**
 * .what = runs one review over a small fixture, with stderr captured
 *
 * .note = deliberate mutation, in a scoped zone: `lines` accumulates via push, and the
 *         console spy restores in a `finally` so no other case inherits it
 */
const runOneReview = async (input: {
  slug: string;
  lookless: number;
  thoughtless?: number;
  answerClean?: boolean;
  /** the twin the re-ask may ride: the fake brain, none, or one that faults to boot */
  twin?: 'fake' | 'none' | 'faults';
}) => {
  const cwd = genTempDir({ slug: input.slug, git: true });
  setOneFile({
    at: path.join(cwd, 'rules/rule.name-the-actor.md'),
    text: '# rule.name-the-actor\n\nname the actor, then the act.\n',
  });
  setOneFile({
    at: path.join(cwd, 'src/paddleOut.ts'),
    text: 'export const paddleOut = 1;\n',
  });
  const fake = genBrainThatAnswersLookless({
    lookless: input.lookless,
    thoughtless: input.thoughtless ?? 0,
    answerClean: input.answerClean ?? false,
  });
  mockTwin.brain = input.twin === 'none' ? null : fake.brain;
  mockTwin.fault =
    input.twin === 'faults'
      ? new ReviewBrainCallError({ error: new Error('twin boot fault') })
      : null;
  const lines: string[] = [];
  const spyErr = jest
    .spyOn(console, 'error')
    .mockImplementation(
      (...args: unknown[]) => void lines.push(args.join(' ')),
    );
  try {
    const outcome = await stepReview(
      {
        rules: 'rules/*.md',
        paths: 'src/**/*.ts',
        mode: 'apply',
        output: path.join(cwd, 'review.md'),
        focus: 'push',
        goal: 'representative',
        cwd,
      },
      { brain: fake.brain },
    ).then(
      (result) => ({ result, error: null }),
      (error: unknown) => ({ result: null, error }),
    );
    return { ...outcome, asks: fake.asks, stderr: lines.join('\n') };
  } finally {
    spyErr.mockRestore();
  }
};

/**
 * .what = no look, no verdict: a lane whose brain shows no look is never counted as approved
 * .why = 🔴 CLAMP. a host that does not think answered a review "0 blockers" in 17 output
 *        tokens, and the answer counted as an approval (issue #972). the lane asks once
 *        more, and a second lookless answer malfunctions the lane, never approves it
 */
describe('stepReview — a brain that answers with no look', () => {
  given('[case1] the brain answers lookless once, then looks', () => {
    const run = useBeforeAll(async () =>
      runOneReview({ slug: 'review-lookless-once', lookless: 1 }),
    );

    when('[t0] the review runs', () => {
      then('it asks a second time and returns the verdict of that ask', () => {
        expect(run.error).toEqual(null);
        expect(run.result?.outcome).toEqual('reviewed');
        expect(run.asks.length).toEqual(2);
      });

      then('the lookless ask is named on stderr, with its spend', () => {
        expect(run.stderr).toContain(
          'the brain answered with no look, so its verdict is not counted',
        );
        expect(run.stderr).toContain('17 output tokens billed');
        expect(run.stderr).toMatchSnapshot();
      });

      then('the realized tokens bill BOTH asks', () => {
        expect(run.result?.metrics.realized.tokens?.output).toEqual(17 + 1106);
      });
    });
  });

  given('[case2] the brain answers lookless on every ask', () => {
    const run = useBeforeAll(async () =>
      runOneReview({ slug: 'review-lookless-always', lookless: 9 }),
    );

    when('[t0] the review runs', () => {
      then('it stops after two asks, never a third', () => {
        expect(run.asks.length).toEqual(2);
      });

      then(
        '🔴 the lane malfunctions, and is never counted as approved',
        async () => {
          expect(run.result).toEqual(null);
          const error = await getError(async () => {
            throw run.error;
          });
          // .note = a ReviewLooklessError, never a ReviewBrainCallError: the partition
          //         retry re-asks only a provider fault, and this ask was already re-asked
          expect(error).toBeInstanceOf(MalfunctionError);
          expect(error).not.toBeInstanceOf(ReviewBrainCallError);
          expect(error.message).toContain(
            'the brain answered with no look, and could not be asked again to look, so the lane has no verdict',
          );
          expect(error.message).toMatchSnapshot();
        },
      );
    });
  });

  given(
    '[case4] the brain looks, with an empty verdict, from a host that reports 0 thought',
    () => {
      const run = useBeforeAll(async () =>
        runOneReview({
          slug: 'review-thoughtless',
          lookless: 0,
          thoughtless: 1,
        }),
      );

      when('[t0] the review runs', () => {
        then('it asks a second time and keeps the verdict of that ask', () => {
          expect(run.error).toEqual(null);
          expect(run.asks.length).toEqual(2);
          expect(run.result?.outcome).toEqual('reviewed');
        });

        then(
          'the set-aside ask is named on stderr, and its cause is thoughtless',
          () => {
            expect(run.stderr).toContain('0 thought');
            expect(run.stderr).toMatchSnapshot();
            expect(run.result?.metrics.realized.tokens?.output).toEqual(
              1106 + 1106,
            );
          },
        );

        then(
          'the realized time sums both asks, never the kept ask alone',
          () => {
            expect(run.result?.metrics.realized.time).toEqual({ seconds: 2 });
          },
        );
      });
    },
  );

  given(
    '[case5] a host that reports 0 thought looks clean, and the twin looks clean too',
    () => {
      const run = useBeforeAll(async () =>
        runOneReview({
          slug: 'review-thoughtless-clean',
          lookless: 0,
          thoughtless: 1,
          answerClean: true,
        }),
      );

      when('[t0] the review runs', () => {
        then('it asks twice, and the lane is clean on the twin answer', () => {
          expect(run.error).toEqual(null);
          expect(run.asks.length).toEqual(2);
          expect(run.result?.outcome).toEqual('reviewed');
          expect(run.result?.summary.blockersCount).toEqual(0);
          expect(run.result?.summary.nitpicksCount).toEqual(0);
        });

        then('the record keeps the twin answer thought and both asks', () => {
          expect(run.result?.metrics.realized.thought).toEqual(2603);
          expect(run.result?.metrics.realized.tokens?.output).toEqual(
            1106 + 1106,
          );
          expect(run.stderr).toMatchSnapshot();
        });
      });
    },
  );

  given(
    '[case6] a host that reports 0 thought looks, and no twin exists for its brain',
    () => {
      const run = useBeforeAll(async () =>
        runOneReview({
          slug: 'review-thoughtless-no-twin',
          lookless: 0,
          thoughtless: 1,
          answerClean: true,
          twin: 'none',
        }),
      );

      when('[t0] the review runs', () => {
        then('it asks once, and keeps the first answer', () => {
          expect(run.error).toEqual(null);
          expect(run.asks.length).toEqual(1);
          expect(run.result?.outcome).toEqual('reviewed');
          expect(run.stderr).not.toContain('set aside');
        });
      });
    },
  );

  given(
    '[case7] a host that reports 0 thought looks, and its twin faults to boot',
    () => {
      const run = useBeforeAll(async () =>
        runOneReview({
          slug: 'review-thoughtless-twin-fault',
          lookless: 0,
          thoughtless: 1,
          answerClean: true,
          twin: 'faults',
        }),
      );

      when('[t0] the review runs', () => {
        then('it asks once, and keeps the first answer, never a fault', () => {
          expect(run.error).toEqual(null);
          expect(run.asks.length).toEqual(1);
          expect(run.result?.outcome).toEqual('reviewed');
        });
      });
    },
  );

  given('[case8] the brain looks on its first ask', () => {
    const run = useBeforeAll(async () =>
      runOneReview({ slug: 'review-lookless-never', lookless: 0 }),
    );

    when('[t0] the review runs', () => {
      then('it asks once, with no retry aside', () => {
        expect(run.asks.length).toEqual(1);
        expect(run.stderr).not.toContain('no look');
        expect(run.result?.metrics.realized.tokens?.output).toEqual(1106);
      });
    });
  });
});
