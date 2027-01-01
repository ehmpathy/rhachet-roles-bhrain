import { given, then, when } from 'test-fns';

import { asReviewOutputTokensOfRealized } from './asReviewOutputTokensOfRealized';
import { genReviewOutputStdout } from './genReviewOutputStdout';

describe('genReviewOutputStdout', () => {
  given('[case1] all good - no issues', () => {
    when('[t0] generated', () => {
      const stdout = genReviewOutputStdout({
        tokens: {
          input: 2260,
          cacheSet: 0,
          cacheGet: 192,
          output: 17,
          total: 2469,
        },
        cost: {
          total: '$0.000481',
        },
        time: {
          total: '21s',
        },
        thought: null,
        look: null,
        paths: {
          logsRelative: '.log/bhrain/review/[time]',
          reviewRelative: 'review-output.md',
        },
        summary: {
          blockersCount: 0,
          nitpicksCount: 0,
        },
      });

      then('matches snapshot', () => {
        expect(stdout).toMatchSnapshot();
      });

      then('shows all good message', () => {
        expect(stdout).toContain('all good 👍');
      });

      then('shows 0 blockers without emoji', () => {
        expect(stdout).toContain('0 blockers');
        expect(stdout).not.toContain('0 blockers 🔴');
      });

      then('shows 0 nitpicks without emoji', () => {
        expect(stdout).toContain('0 nitpicks');
        expect(stdout).not.toContain('0 nitpicks 🟠');
      });
    });
  });

  given('[case2] blockers only', () => {
    when('[t0] single blocker', () => {
      const stdout = genReviewOutputStdout({
        tokens: {
          input: 3000,
          cacheSet: 100,
          cacheGet: 0,
          output: 250,
          total: 3350,
        },
        cost: {
          total: '$0.001234',
        },
        time: {
          total: '15s',
        },
        thought: null,
        look: null,
        paths: {
          logsRelative: '.log/bhrain/review/[time]',
          reviewRelative: 'review-output.md',
        },
        summary: {
          blockersCount: 1,
          nitpicksCount: 0,
        },
      });

      then('matches snapshot', () => {
        expect(stdout).toMatchSnapshot();
      });

      then('shows singular blocker with emoji', () => {
        expect(stdout).toContain('1 blocker 🔴');
      });

      then('no issues found line', () => {
        expect(stdout).not.toContain('issues found');
        expect(stdout).toContain('└─ 0 nitpicks');
      });
    });

    when('[t1] multiple blockers', () => {
      const stdout = genReviewOutputStdout({
        tokens: {
          input: 3000,
          cacheSet: 100,
          cacheGet: 0,
          output: 500,
          total: 3600,
        },
        cost: {
          total: '$0.002500',
        },
        time: {
          total: '18s',
        },
        thought: null,
        look: null,
        paths: {
          logsRelative: '.log/bhrain/review/[time]',
          reviewRelative: 'review-output.md',
        },
        summary: {
          blockersCount: 3,
          nitpicksCount: 0,
        },
      });

      then('matches snapshot', () => {
        expect(stdout).toMatchSnapshot();
      });

      then('shows plural blockers with emoji', () => {
        expect(stdout).toContain('3 blockers 🔴');
      });
    });
  });

  given('[case3] nitpicks only', () => {
    when('[t0] single nitpick', () => {
      const stdout = genReviewOutputStdout({
        tokens: {
          input: 2000,
          cacheSet: 0,
          cacheGet: 500,
          output: 100,
          total: 2600,
        },
        cost: {
          total: '$0.000800',
        },
        time: {
          total: '10s',
        },
        thought: null,
        look: null,
        paths: {
          logsRelative: '.log/bhrain/review/[time]',
          reviewRelative: 'output.md',
        },
        summary: {
          blockersCount: 0,
          nitpicksCount: 1,
        },
      });

      then('matches snapshot', () => {
        expect(stdout).toMatchSnapshot();
      });

      then('shows singular nitpick with emoji', () => {
        expect(stdout).toContain('1 nitpick 🟠');
      });

      then('nitpicks is last line', () => {
        expect(stdout).not.toContain('issues found');
        expect(stdout.trim().endsWith('🟠')).toBe(true);
      });
    });

    when('[t1] multiple nitpicks', () => {
      const stdout = genReviewOutputStdout({
        tokens: {
          input: 2000,
          cacheSet: 0,
          cacheGet: 500,
          output: 200,
          total: 2700,
        },
        cost: {
          total: '$0.001000',
        },
        time: {
          total: '12s',
        },
        thought: null,
        look: null,
        paths: {
          logsRelative: '.log/bhrain/review/[time]',
          reviewRelative: 'output.md',
        },
        summary: {
          blockersCount: 0,
          nitpicksCount: 4,
        },
      });

      then('matches snapshot', () => {
        expect(stdout).toMatchSnapshot();
      });

      then('shows plural nitpicks with emoji', () => {
        expect(stdout).toContain('4 nitpicks 🟠');
      });
    });
  });

  given('[case4] both blockers and nitpicks', () => {
    when('[t0] mixed issues', () => {
      const stdout = genReviewOutputStdout({
        tokens: {
          input: 4000,
          cacheSet: 200,
          cacheGet: 100,
          output: 800,
          total: 5100,
        },
        cost: {
          total: '$0.005000',
        },
        time: {
          total: '25s',
        },
        thought: null,
        look: null,
        paths: {
          logsRelative: '.log/bhrain/review/[time]',
          reviewRelative: 'full-review.md',
        },
        summary: {
          blockersCount: 2,
          nitpicksCount: 3,
        },
      });

      then('matches snapshot', () => {
        expect(stdout).toMatchSnapshot();
      });

      then('shows blockers with emoji', () => {
        expect(stdout).toContain('2 blockers 🔴');
      });

      then('shows nitpicks with emoji', () => {
        expect(stdout).toContain('3 nitpicks 🟠');
      });

      then('nitpicks is last line', () => {
        expect(stdout).not.toContain('issues found');
        expect(stdout.trim().endsWith('🟠')).toBe(true);
      });
    });
  });

  given('[case5] large token counts', () => {
    when('[t0] numbers formatted with commas', () => {
      const stdout = genReviewOutputStdout({
        tokens: {
          input: 125000,
          cacheSet: 50000,
          cacheGet: 25000,
          output: 5000,
          total: 205000,
        },
        cost: {
          total: '$0.150000',
        },
        time: {
          total: '2m 30s',
        },
        thought: null,
        look: null,
        paths: {
          logsRelative: '.log/bhrain/review/[time]',
          reviewRelative: 'large-review.md',
        },
        summary: {
          blockersCount: 10,
          nitpicksCount: 25,
        },
      });

      then('matches snapshot', () => {
        expect(stdout).toMatchSnapshot();
      });

      then('formats large numbers with commas', () => {
        expect(stdout).toContain('125,000');
        expect(stdout).toContain('205,000');
      });
    });
  });

  given('[case6] a run whose spend is unmeasured', () => {
    when('[t0] the run returns no tokens and no cost', () => {
      const stdout = genReviewOutputStdout({
        // the tokens a run returns where its spend is unmeasured, cast at the one seam
        tokens: asReviewOutputTokensOfRealized({ tokens: null }),
        cost: {
          total: null,
        },
        time: {
          total: '1s',
        },
        thought: null,
        look: null,
        paths: {
          logsRelative: '.log/bhrain/review/[time]',
          reviewRelative: 'review.md',
        },
        summary: {
          blockersCount: 0,
          nitpicksCount: 1,
        },
      });

      then('matches snapshot', () => {
        expect(stdout).toMatchSnapshot();
      });

      then(
        '🔴 the tokens and cost branches collapse into one spend row, and the time branch stays',
        () => {
          expect(stdout).toContain(
            '✨ metrics.realized\n   ├─ spend: unmeasured 🟡 the brain reported no usage — unknown, not $0\n   ├─ thought: — (unmeasured)\n   └─ time\n      └─ total: 1s',
          );
          expect(stdout).not.toContain('├─ tokens');
          expect(stdout).not.toContain('├─ cost');
        },
      );

      then('🔴 the caveat appears exactly once', () => {
        expect(stdout.match(/unknown, not \$0/g)?.length).toEqual(1);
        expect(stdout.match(/🟡/g)?.length).toEqual(1);
      });

      then('🔴 no spend figure renders as a number or as $0', () => {
        expect(stdout).not.toMatch(/: \$\d/);
        expect(stdout).not.toMatch(/(input|cache\.set|cache\.get|output): \d/);
      });
    });
  });

  given('[case7] a run whose spend is PARTLY unmeasured', () => {
    when('[t0] the input-side counts are measured and the rest are not', () => {
      const stdout = genReviewOutputStdout({
        tokens: {
          input: 1200,
          cacheSet: 0,
          cacheGet: 4800,
          output: null,
          total: null,
        },
        cost: {
          total: null,
        },
        time: {
          total: '1s',
        },
        thought: null,
        look: null,
        paths: {
          logsRelative: '.log/bhrain/review/[time]',
          reviewRelative: 'review.md',
        },
        summary: {
          blockersCount: 0,
          nitpicksCount: 0,
        },
      });

      then('matches snapshot', () => {
        expect(stdout).toMatchSnapshot();
      });

      then('🔴 each absent figure renders as a bare mark', () => {
        expect(stdout).toContain('│  ├─ output: —\n');
        expect(stdout).toContain('│  ├─ total: —\n');
        expect(stdout).toContain('├─ input: 1,200');
        expect(stdout).toContain('├─ cache.get: 4,800');
      });

      then(
        '🔴 the caveat closes each branch with an absent figure, once per branch, never per row',
        () => {
          expect(stdout).toContain(
            '   ├─ tokens\n   │  ├─ input: 1,200\n   │  ├─ cache.set: 0\n   │  ├─ cache.get: 4,800\n   │  ├─ output: —\n   │  ├─ thought: — (host does not tell)\n   │  ├─ total: —\n   │  └─ — = unmeasured, not zero\n   ├─ cost\n   │  ├─ total: —\n   │  └─ — = unmeasured, not zero\n   └─ time',
          );
          // two branches carry an absent figure, so the key appears twice, once each
          expect(stdout.match(/— = unmeasured, not zero/g)?.length).toEqual(2);
        },
      );

      then('🔴 the absent cost never renders as $0', () => {
        expect(stdout).not.toMatch(/total: \$/);
      });
    });

    when('[t1] every figure is measured', () => {
      const stdout = genReviewOutputStdout({
        tokens: {
          input: 1200,
          cacheSet: 0,
          cacheGet: 4800,
          output: 300,
          total: 6300,
        },
        cost: {
          total: '$0.0120',
        },
        time: {
          total: '1s',
        },
        thought: null,
        look: null,
        paths: {
          logsRelative: '.log/bhrain/review/[time]',
          reviewRelative: 'review.md',
        },
        summary: {
          blockersCount: 0,
          nitpicksCount: 0,
        },
      });

      then('no branch carries the key', () => {
        expect(stdout).not.toContain('unmeasured');
        expect(stdout).toContain('│  └─ total: 6,300');
        expect(stdout).toContain('│  └─ total: $0.0120');
      });
    });
  });

  given('[case11] the record of thought and look (#972)', () => {
    const shared = {
      tokens: {
        input: 41380,
        cacheSet: 0,
        cacheGet: 38912,
        output: 3204,
        total: 83496,
      },
      cost: { total: '$0.004127' },
      time: { total: '48s' },
      paths: {
        logsRelative: '.log/bhrain/review/[time]',
        reviewRelative: 'review.md',
      },
      summary: { blockersCount: 1, nitpicksCount: 0 },
    };

    when('[t0] a thinker reports its thought', () => {
      const stdout = genReviewOutputStdout({
        ...shared,
        thought: 2871,
        look: { lines: 4, owed: 2 },
      });

      then('matches snapshot', () => {
        expect(stdout).toMatchSnapshot();
      });

      then('the count renders beside the output it is part of', () => {
        expect(stdout).toContain('├─ thought: 2,871');
      });

      then('the look renders its lines beside the lines owed', () => {
        expect(stdout).toContain('├─ look: 4 lines, 2 owed');
      });
    });

    when('[t1] a bare host reports no thought', () => {
      const stdout = genReviewOutputStdout({
        ...shared,
        thought: null,
        look: { lines: 1, owed: 1 },
      });

      then('matches snapshot', () => {
        expect(stdout).toMatchSnapshot();
      });

      then('it says the host does not tell, never a fake 0', () => {
        expect(stdout).toContain('thought: — (host does not tell)');
        expect(stdout).not.toContain('thought: 0');
      });

      then('an unreported thought never fires the unmeasured key', () => {
        expect(stdout).not.toContain('unmeasured, not zero');
      });

      then('a line counts in the singular', () => {
        expect(stdout).toContain('├─ look: 1 line, 1 owed');
      });
    });

    when('[t2] no look was read', () => {
      const stdout = genReviewOutputStdout({
        ...shared,
        thought: null,
        look: null,
      });

      then('the look line is omitted', () => {
        expect(stdout).not.toContain('look:');
      });

      then('the stdout matches its snapshot', () => {
        expect(stdout).toMatchSnapshot();
      });
    });

    when(
      '[t3] the spend is unmeasured, and the host reported its thought',
      () => {
        const stdout = genReviewOutputStdout({
          ...shared,
          tokens: asReviewOutputTokensOfRealized({ tokens: null }),
          cost: { total: null },
          thought: 2871,
          look: { lines: 4, owed: 2 },
        });

        then('matches snapshot', () => {
          expect(stdout).toMatchSnapshot();
        });

        then(
          'the thought and the look ride beside the unmeasured spend',
          () => {
            expect(stdout).toContain(
              'unknown, not $0\n   ├─ thought: 2,871\n   ├─ look: 4 lines, 2 owed',
            );
          },
        );
      },
    );

    when('[t4] a host reports a thought of zero, with a look that read', () => {
      const stdout = genReviewOutputStdout({
        ...shared,
        thought: 0,
        look: { lines: 2, owed: 2 },
      });

      then('matches snapshot', () => {
        expect(stdout).toMatchSnapshot();
      });

      then('the zero renders as a count, never as "does not tell"', () => {
        expect(stdout).toContain('├─ thought: 0');
        expect(stdout).not.toContain('host does not tell');
      });
    });

    when('[t5] an answer with many output tokens wrote no counted look', () => {
      const stdout = genReviewOutputStdout({
        ...shared,
        thought: 2871,
        look: { lines: 0, owed: 2 },
      });

      then('matches snapshot', () => {
        expect(stdout).toMatchSnapshot();
      });

      then('the zero lines render beside the lines owed', () => {
        expect(stdout).toContain('├─ look: 0 lines, 2 owed');
      });
    });
  });
});
