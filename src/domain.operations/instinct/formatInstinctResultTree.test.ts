import { given, then, when } from 'test-fns';

import { formatInstinctResultTree } from './formatInstinctResultTree';
import type { InstinctResult } from './stepInstinct';

const CONCERNS: InstinctResult extends infer R
  ? R extends { status: 'asked'; concerns: infer C }
    ? C
    : never
  : never = [
  {
    claim: 'the suite passes',
    concern: 'no read backs it; the turn ran no test',
  },
  {
    claim: 'the file is gone',
    concern: 'the record "file-gone" is absent',
  },
];

/**
 * .what = the three trees `rhx instinct` renders, each pinned
 * .why = an asked tree needs a live brain in acceptance, so each variant is pinned here, at the
 *        pure transform, where a drift in any branch shows in the diff (rule.forbid.friction-hazards)
 */
describe('formatInstinctResultTree', () => {
  given('[case1] a plan', () => {
    when('[t0] it renders', () => {
      const tree = formatInstinctResultTree({
        result: {
          status: 'planned',
          text: 'the suite passes\nthe file is gone',
          rules: ['briefs/judge/a.md', 'briefs/judge/b.md'],
          refs: [],
        },
      });
      then('it names the counts and the text the ask would read', () => {
        expect(tree).toContain('🫧 instinct --mode plan');
        expect(tree).toContain('├─ rules: 2');
        expect(tree).toContain('│  the suite passes');
      });
      then('it matches the snapshot', () => {
        expect(tree).toMatchSnapshot();
      });
    });
  });

  given('[case2] a plan whose prefilter kept no line', () => {
    when('[t0] it renders', () => {
      const tree = formatInstinctResultTree({
        result: { status: 'planned', text: '', rules: ['a.md'], refs: [] },
      });
      then('it says the text is empty', () => {
        expect(tree).toContain('(empty after the prefilter)');
      });
      then('it matches the snapshot', () => {
        expect(tree).toMatchSnapshot();
      });
    });
  });

  given('[case3] a skip that still voices a recorded contradiction', () => {
    when('[t0] it renders', () => {
      const tree = formatInstinctResultTree({
        result: {
          status: 'skipped',
          reason: 'no unbacked line',
          concerns: CONCERNS.slice(1),
          contradictions: CONCERNS.slice(1),
          logDir: null,
        },
      });
      then('it names the skip and the one concern', () => {
        expect(tree).toContain('├─ skipped: no unbacked line');
        expect(tree).toContain('└─ 1 concern');
      });
      then('it matches the snapshot', () => {
        expect(tree).toMatchSnapshot();
      });
    });
  });

  given('[case4] an ask that raised two concerns', () => {
    when('[t0] it renders', () => {
      const tree = formatInstinctResultTree({
        result: {
          status: 'asked',
          concerns: CONCERNS,
          contradictions: CONCERNS.slice(1),
          logDir: '.log/bhrain/instinct/run=example',
          isBrainFaulted: false,
        },
      });
      then('it names the log and each concern under the count', () => {
        expect(tree).toContain('├─ log: .log/bhrain/instinct/');
        expect(tree).toContain('└─ 2 concerns');
        expect(tree).toContain('├─ "the suite passes"');
        expect(tree).toContain('└─ "the file is gone"');
      });
      then('it matches the snapshot', () => {
        expect(tree).toMatchSnapshot();
      });
    });
  });

  given('[case5] an ask that raised none', () => {
    when('[t0] it renders', () => {
      const tree = formatInstinctResultTree({
        result: {
          status: 'asked',
          concerns: [],
          contradictions: [],
          logDir: '.log/bhrain/instinct/x',
          isBrainFaulted: false,
        },
      });
      then('it reads still, with zero concerns', () => {
        expect(tree).toContain('🦉 the pond is still');
        expect(tree).toContain('└─ 0 concerns');
      });
      then('it matches the snapshot', () => {
        expect(tree).toMatchSnapshot();
      });
    });
  });
});
