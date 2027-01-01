import { given, then, when } from 'test-fns';

import { isReviewAnswerLookless } from '@src/domain.operations/review/isReviewAnswerLookless';

const ISSUE = {};
const THREE_LINES = [
  'rule.a.md: the add function checked — a plain sum, no defect seen',
  'rule.b.md: the export shape checked — one named export, as owed',
  'rule.c.md: the file header checked — what and why are present',
];
const ONE_LINE = [
  'rule.a.md: the add function checked — a plain sum, no defect',
];

const TEST_CASES: {
  description: string;
  given: {
    look: string[];
    blockers: unknown[];
    nitpicks: unknown[];
    tokensOutput: number | null;
    rulesCount: number;
  };
  expect: { lookless: boolean };
}[] = [
  {
    description:
      'the host that missed: empty verdict, no look, 17 output tokens',
    given: {
      look: [],
      blockers: [],
      nitpicks: [],
      tokensOutput: 17,
      rulesCount: 4,
    },
    expect: { lookless: true },
  },
  {
    description:
      'the host that missed: empty verdict, no look, 19 output tokens',
    given: {
      look: [],
      blockers: [],
      nitpicks: [],
      tokensOutput: 19,
      rulesCount: 1,
    },
    expect: { lookless: true },
  },
  {
    description: 'a thinker: empty verdict, no look lines, 1,106 output tokens',
    given: {
      look: [],
      blockers: [],
      nitpicks: [],
      tokensOutput: 1106,
      rulesCount: 4,
    },
    expect: { lookless: false },
  },
  {
    description: 'a host that thinks silent: a terse look, few tokens',
    given: {
      look: THREE_LINES,
      blockers: [],
      nitpicks: [],
      tokensOutput: 90,
      rulesCount: 4,
    },
    expect: { lookless: false },
  },
  {
    description: 'a named blocker has looked, however few the tokens',
    given: {
      look: [],
      blockers: [ISSUE],
      nitpicks: [],
      tokensOutput: 17,
      rulesCount: 4,
    },
    expect: { lookless: false },
  },
  {
    description: 'a named nitpick has looked, however few the tokens',
    given: {
      look: [],
      blockers: [],
      nitpicks: [ISSUE],
      tokensOutput: 17,
      rulesCount: 4,
    },
    expect: { lookless: false },
  },
  {
    description: 'a one-rule lane owes one line, and one line is enough',
    given: {
      look: ONE_LINE,
      blockers: [],
      nitpicks: [],
      tokensOutput: 40,
      rulesCount: 1,
    },
    expect: { lookless: false },
  },
  {
    description: 'a two-rule lane owes two lines, and one line is not',
    given: {
      look: ONE_LINE,
      blockers: [],
      nitpicks: [],
      tokensOutput: 40,
      rulesCount: 2,
    },
    expect: { lookless: true },
  },
  {
    description: 'a wide rubric owes two lines, never one per rule',
    given: {
      look: THREE_LINES,
      blockers: [],
      nitpicks: [],
      tokensOutput: 40,
      rulesCount: 147,
    },
    expect: { lookless: false },
  },
  {
    description:
      'a wide rubric owes two lines, so the two lines of a host that rightly skips rules are a look',
    given: {
      look: THREE_LINES.slice(0, 2),
      blockers: [],
      nitpicks: [],
      tokensOutput: 180,
      rulesCount: 25,
    },
    expect: { lookless: false },
  },
  {
    description: 'a wide rubric that writes one line is asked again',
    given: {
      look: ONE_LINE,
      blockers: [],
      nitpicks: [],
      tokensOutput: 40,
      rulesCount: 25,
    },
    expect: { lookless: true },
  },
  {
    description: 'an answer of dots is an answer with no look',
    given: {
      look: ['...', '...', '...'],
      blockers: [],
      nitpicks: [],
      tokensOutput: 40,
      rulesCount: 4,
    },
    expect: { lookless: true },
  },
  {
    description: 'one line said over and over counts once',
    given: {
      look: [ONE_LINE[0]!, ONE_LINE[0]!, ` ${ONE_LINE[0]!.toUpperCase()} `],
      blockers: [],
      nitpicks: [],
      tokensOutput: 40,
      rulesCount: 4,
    },
    expect: { lookless: true },
  },
  {
    description: 'a bare ok or one word is no line',
    given: {
      look: ['ok', 'thesis', 'fine'],
      blockers: [],
      nitpicks: [],
      tokensOutput: 40,
      rulesCount: 4,
    },
    expect: { lookless: true },
  },
  {
    description: 'an unreported output count cannot prove a lack of look',
    given: {
      look: [],
      blockers: [],
      nitpicks: [],
      tokensOutput: null,
      rulesCount: 4,
    },
    expect: { lookless: false },
  },
];

describe('isReviewAnswerLookless', () => {
  TEST_CASES.forEach((thisCase, index) => {
    given(`[case${index + 1}] ${thisCase.description}`, () => {
      when('[t0] the answer is judged', () => {
        then('it is judged as expected', () => {
          const lookless = isReviewAnswerLookless({
            output: {
              look: thisCase.given.look,
              blockers: thisCase.given.blockers,
              nitpicks: thisCase.given.nitpicks,
            },
            tokensOutput: thisCase.given.tokensOutput,
            rulesCount: thisCase.given.rulesCount,
          });
          expect(lookless).toEqual(thisCase.expect.lookless);
        });
      });
    });
  });
});
