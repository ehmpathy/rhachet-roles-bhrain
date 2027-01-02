import { given, then, when } from 'test-fns';

import { getOneReviewSeenLinesCounted } from '@src/domain.operations/review/getOneReviewSeenLinesCounted';

const TEST_CASES = [
  {
    description: 'lines of words count, each once',
    seen: [
      'rule-a.md: checked the guard — found it sound',
      'rule-b.md: read the tests — all pass here',
    ],
    expect: 2,
  },
  {
    description: 'dots and a bare ok count as no line',
    seen: ['...', 'ok', 'fine'],
    expect: 0,
  },
  {
    description: 'a line said again counts once, without case or edge space',
    seen: [
      'rule-a.md: checked the guard — found it sound',
      '  RULE-A.md: checked the guard — FOUND it sound ',
    ],
    expect: 1,
  },
  {
    description: 'a rule path alone supplies no word',
    seen: ['path/to/some-rule-file.md: ok'],
    expect: 0,
  },
  {
    description: 'bare rule paths with no colon count as no line',
    seen: [
      'rule.require.failfast.md',
      'briefs/practices/rule.forbid.failhide.md',
      'path to some rule file here',
    ],
    expect: 0,
  },
  {
    description: 'a rule path echoed in the said part counts as no line',
    seen: ['rules/rule.a.md: rules/rule.a.md checked'],
    expect: 0,
  },
  {
    description:
      'three varied paths, each echoed in its said part, count as no line',
    seen: [
      'rules/rule.a.md: rules/rule.a.md checked',
      'rules/rule.b.md: rules/rule.b.md checked',
      'rules/rule.c.md: rules/rule.c.md checked',
    ],
    expect: 0,
  },
  {
    description: 'a said part of only path words counts as no line',
    seen: ['rules/rule.require.failfast.md: rule require failfast md'],
    expect: 0,
  },
  {
    description: 'an echo of the example with another dash counts as no line',
    seen: [
      'path/to/rule.md: the parts of the target you checked - what you saw in them',
    ],
    expect: 0,
  },
  {
    description: 'one claim under many rule paths counts once',
    seen: [
      'rule-a.md: checked the guard and found it sound',
      'rule-b.md: checked the guard and found it sound',
      'rule-c.md: checked the guard and found it sound',
    ],
    expect: 1,
  },
  {
    description: 'words of another alphabet count as words',
    seen: ['rule-a.md: prüfte die Dateien und fand keine Fehler'],
    expect: 1,
  },
  {
    description: 'a dash-separated line with no colon counts as no line',
    seen: ['rule-a.md - checked the guard and found it sound'],
    expect: 0,
  },
  {
    description: 'a copy of the prompt example counts as no line',
    seen: [
      'path/to/rule.md: the parts of the target you checked — what you saw in them',
    ],
    expect: 0,
  },
  {
    description: 'a copy of the prompt placeholder counts as no line',
    seen: ['path/to/rule.md: <parts checked> — <what you saw>'],
    expect: 0,
  },
];

describe('getOneReviewSeenLinesCounted', () => {
  TEST_CASES.forEach((thisCase, index) => {
    given(`[case${index + 1}] ${thisCase.description}`, () => {
      when('[t0] its look lines are counted', () => {
        then('it counts the lines of words', () => {
          expect(getOneReviewSeenLinesCounted({ seen: thisCase.seen })).toEqual(
            thisCase.expect,
          );
        });
      });
    });
  });
});
