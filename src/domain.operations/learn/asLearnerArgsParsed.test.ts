import { ConstraintError } from 'helpful-errors';
import { getError } from 'test-fns';

import { asLearnerArgsParsed } from './asLearnerArgsParsed';

const SKILL = 'learn.via.walk';
const FLAGS_KNOWN = ['--stop', '--say'] as const;

/**
 * .what = an argv as node hands it: the binary, the entry, then the args
 */
const asArgv = (args: string[]): string[] => ['node', 'entry.js', ...args];

const TEST_CASES_PARSED = [
  {
    description: 'a verb and its flags',
    given: ['set', '--stop', 'feel', '--say', 'calm'],
    expected: {
      verb: 'set',
      flags: { stop: 'feel', say: 'calm' },
      isHelp: false,
    },
  },
  {
    description: 'no args: no verb, no flags',
    given: [],
    expected: { verb: null, flags: {}, isHelp: false },
  },
  {
    description: '--help wins over a verb and an unknown flag',
    given: ['set', '--nope', '--help'],
    expected: { verb: null, flags: {}, isHelp: true },
  },
  {
    description: 'the rhachet-injected flags pass through unseen',
    given: ['--skill', 'learn.via.walk', '--repo', 'bhrain', 'get'],
    expected: { verb: 'get', flags: {}, isHelp: false },
  },
];

const TEST_CASES_REFUSED = [
  {
    description: 'an unknown flag names --help as its fix',
    given: ['set', '--nope', 'x'],
    expected: { reason: "unknown flag '--nope'", fix: `rhx ${SKILL} --help` },
  },
  {
    description: 'a flag with no value',
    given: ['set', '--stop'],
    expected: {
      reason: '--stop needs a value',
      fix: `pass it as --stop '<value>'; see rhx ${SKILL} --help`,
    },
  },
  {
    description: 'a flag whose value is another flag',
    given: ['set', '--stop', '--say', 'x'],
    expected: {
      reason: '--stop needs a value',
      fix: `pass it as --stop '<value>'; see rhx ${SKILL} --help`,
    },
  },
  {
    description: 'a flag given twice, never a silent last-wins',
    given: ['set', '--stop', 'feel', '--stop', 'learn'],
    expected: {
      reason: '--stop is given more than once',
      fix: 'pass --stop once',
    },
  },
  {
    description: 'a second positional',
    given: ['set', 'again'],
    expected: {
      reason: "unexpected argument 'again'",
      fix: `rhx ${SKILL} --help`,
    },
  },
];

describe('asLearnerArgsParsed', () => {
  TEST_CASES_PARSED.map((thisCase) =>
    test(thisCase.description, () => {
      expect(
        asLearnerArgsParsed({
          argv: asArgv(thisCase.given),
          skill: SKILL,
          flagsKnown: FLAGS_KNOWN,
        }),
      ).toEqual(thisCase.expected);
    }),
  );

  TEST_CASES_REFUSED.map((thisCase) =>
    test(`refused: ${thisCase.description}`, async () => {
      const error = await getError(async () =>
        asLearnerArgsParsed({
          argv: asArgv(thisCase.given),
          skill: SKILL,
          flagsKnown: FLAGS_KNOWN,
        }),
      );
      expect(error).toBeInstanceOf(ConstraintError);
      expect((error as ConstraintError).metadata).toEqual({
        reason: thisCase.expected.reason,
        leaves: [],
        fix: thisCase.expected.fix,
      });
    }),
  );
});
