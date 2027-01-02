import { given, then, when } from 'test-fns';

import { isReviewAnswerUnseen } from '@src/domain.operations/review/isReviewAnswerUnseen';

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
    seen: string[];
    blockers: unknown[];
    nitpicks: unknown[];
    tokensOutput: number | null;
    rulesCount: number;
  };
  expect: { unseen: boolean };
}[] = [
  {
    description:
      'the host that missed: empty verdict, no look, 17 output tokens',
    given: {
      seen: [],
      blockers: [],
      nitpicks: [],
      tokensOutput: 17,
      rulesCount: 4,
    },
    expect: { unseen: true },
  },
  {
    description:
      'the host that missed: empty verdict, no look, 19 output tokens',
    given: {
      seen: [],
      blockers: [],
      nitpicks: [],
      tokensOutput: 19,
      rulesCount: 1,
    },
    expect: { unseen: true },
  },
  {
    description: 'a thinker: empty verdict, no look lines, 1,106 output tokens',
    given: {
      seen: [],
      blockers: [],
      nitpicks: [],
      tokensOutput: 1106,
      rulesCount: 4,
    },
    expect: { unseen: false },
  },
  {
    description: 'a host that thinks silent: a terse look, few tokens',
    given: {
      seen: THREE_LINES,
      blockers: [],
      nitpicks: [],
      tokensOutput: 90,
      rulesCount: 4,
    },
    expect: { unseen: false },
  },
  {
    description: 'a named blocker has looked, however few the tokens',
    given: {
      seen: [],
      blockers: [ISSUE],
      nitpicks: [],
      tokensOutput: 17,
      rulesCount: 4,
    },
    expect: { unseen: false },
  },
  {
    description: 'a named nitpick has looked, however few the tokens',
    given: {
      seen: [],
      blockers: [],
      nitpicks: [ISSUE],
      tokensOutput: 17,
      rulesCount: 4,
    },
    expect: { unseen: false },
  },
  {
    description: 'a one-rule lane owes one line, and one line is enough',
    given: {
      seen: ONE_LINE,
      blockers: [],
      nitpicks: [],
      tokensOutput: 40,
      rulesCount: 1,
    },
    expect: { unseen: false },
  },
  {
    description: 'a two-rule lane owes two lines, and one line is not',
    given: {
      seen: ONE_LINE,
      blockers: [],
      nitpicks: [],
      tokensOutput: 40,
      rulesCount: 2,
    },
    expect: { unseen: true },
  },
  {
    description: 'a wide rubric owes two lines, never one per rule',
    given: {
      seen: THREE_LINES,
      blockers: [],
      nitpicks: [],
      tokensOutput: 40,
      rulesCount: 147,
    },
    expect: { unseen: false },
  },
  {
    description:
      'a wide rubric owes two lines, so the two lines of a host that rightly skips rules are a look',
    given: {
      seen: THREE_LINES.slice(0, 2),
      blockers: [],
      nitpicks: [],
      tokensOutput: 180,
      rulesCount: 25,
    },
    expect: { unseen: false },
  },
  {
    description: 'a wide rubric that writes one line is asked again',
    given: {
      seen: ONE_LINE,
      blockers: [],
      nitpicks: [],
      tokensOutput: 40,
      rulesCount: 25,
    },
    expect: { unseen: true },
  },
  {
    description: 'an answer of dots is an answer with no look',
    given: {
      seen: ['...', '...', '...'],
      blockers: [],
      nitpicks: [],
      tokensOutput: 40,
      rulesCount: 4,
    },
    expect: { unseen: true },
  },
  {
    description: 'one line said over and over counts once',
    given: {
      seen: [ONE_LINE[0]!, ONE_LINE[0]!, ` ${ONE_LINE[0]!.toUpperCase()} `],
      blockers: [],
      nitpicks: [],
      tokensOutput: 40,
      rulesCount: 4,
    },
    expect: { unseen: true },
  },
  {
    description: 'a bare ok or one word is no line',
    given: {
      seen: ['ok', 'thesis', 'fine'],
      blockers: [],
      nitpicks: [],
      tokensOutput: 40,
      rulesCount: 4,
    },
    expect: { unseen: true },
  },
  {
    description: 'an unreported output count cannot prove a lack of look',
    given: {
      seen: [],
      blockers: [],
      nitpicks: [],
      tokensOutput: null,
      rulesCount: 4,
    },
    expect: { unseen: false },
  },
];

describe('isReviewAnswerUnseen', () => {
  TEST_CASES.forEach((thisCase, index) => {
    given(`[case${index + 1}] ${thisCase.description}`, () => {
      when('[t0] the answer is judged', () => {
        then('it is judged as expected', () => {
          const unseen = isReviewAnswerUnseen({
            output: {
              seen: thisCase.given.seen,
              blockers: thisCase.given.blockers,
              nitpicks: thisCase.given.nitpicks,
            },
            tokensOutput: thisCase.given.tokensOutput,
            rulesCount: thisCase.given.rulesCount,
          });
          expect(unseen).toEqual(thisCase.expect.unseen);
        });
      });
    });
  });
});
