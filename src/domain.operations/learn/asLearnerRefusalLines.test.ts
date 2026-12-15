import { ConstraintError } from 'helpful-errors';
import { given, then, when } from 'test-fns';

import { asLearnerRefusal } from './asLearnerRefusal';
import { asLearnerRefusalLines } from './asLearnerRefusalLines';

const SKILL = 'learn.via.reflect';

const TEST_CASES = [
  {
    description: 'the reason alone: the header and naught else',
    given: { reason: 'a verb is required', leaves: [], fix: null },
    expected: ['✋ ConstraintError: learn.via.reflect: a verb is required'],
  },
  {
    description: 'a fix and no leaves: the fix is the last branch',
    given: { reason: 'unknown flag', leaves: [], fix: `rhx ${SKILL} --help` },
    expected: [
      '✋ ConstraintError: learn.via.reflect: unknown flag',
      `   └─ fix: rhx ${SKILL} --help`,
    ],
  },
  {
    description: 'leaves and no fix: the last leaf closes the tree',
    given: {
      reason: 'a shallow answer',
      leaves: ['too short', 'a repeat'],
      fix: null,
    },
    expected: [
      '✋ ConstraintError: learn.via.reflect: a shallow answer',
      '   ├─ too short',
      '   └─ a repeat',
    ],
  },
  {
    description:
      'leaves and a fix: every leaf branches, the fix closes the tree',
    given: {
      reason: 'a shallow answer',
      leaves: ['too short'],
      fix: 'say more',
    },
    expected: [
      '✋ ConstraintError: learn.via.reflect: a shallow answer',
      '   ├─ too short',
      '   └─ fix: say more',
    ],
  },
];

describe('asLearnerRefusalLines', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      const error = asLearnerRefusal({ skill: SKILL, ...thisCase.given });
      expect(asLearnerRefusalLines({ skill: SKILL, error })).toEqual(
        thisCase.expected,
      );
    }),
  );

  given('[case1] a foreign ConstraintError with no metadata', () => {
    const error = new ConstraintError('the first line\nthe second line');

    when('[t0] the refusal lines are made', () => {
      then('it falls back to its first message line, header once', () => {
        expect(asLearnerRefusalLines({ skill: SKILL, error })).toEqual([
          `✋ ConstraintError: ${SKILL}: the first line`,
        ]);
      });
    });
  });
});
