import { getOneWalkIdle } from './getOneWalkIdle';

/** an instant `mins` past the base date's midnight, built at run time so no file holds a clock */
const atMins = (mins: number): string =>
  new Date(Date.parse('2026-11-27') + mins * 60_000).toJSON();

const NOW = Date.parse('2026-11-27') + 720 * 60_000;

const TEST_CASES = [
  {
    description: 'a prompt after the last stop: the recorded gap is the idle',
    given: {
      activity: {
        firstSeenAt: null,
        lastStopAt: atMins(660),
        promptAt: atMins(700),
        idleBeforeMins: 40,
      },
      now: NOW,
      byHand: false,
    },
    expect: { output: { mins: 40, how: 'the gap before this turn began' } },
  },
  {
    description:
      'a prompt after the last stop with no gap recorded: idle unknown',
    given: {
      activity: {
        firstSeenAt: null,
        lastStopAt: atMins(660),
        promptAt: atMins(700),
        idleBeforeMins: null,
      },
      now: NOW,
      byHand: false,
    },
    expect: { output: null },
  },
  {
    description:
      'by hand, no prompt since the last stop: the time since that stop',
    given: {
      activity: {
        firstSeenAt: null,
        lastStopAt: atMins(690),
        promptAt: atMins(660),
        idleBeforeMins: 5,
      },
      now: NOW,
      byHand: true,
    },
    expect: {
      output: {
        mins: 30,
        how: 'the time since the last Stop, as no prompt hook was recorded',
      },
    },
  },
  {
    description:
      'a hook, no prompt since the last stop: idle unknown, never guessed',
    given: {
      activity: {
        firstSeenAt: null,
        lastStopAt: atMins(690),
        promptAt: null,
        idleBeforeMins: null,
      },
      now: NOW,
      byHand: false,
    },
    expect: { output: null },
  },
  {
    description: 'by hand with no stop ever seen: idle unknown',
    given: {
      activity: {
        firstSeenAt: null,
        lastStopAt: null,
        promptAt: null,
        idleBeforeMins: null,
      },
      now: NOW,
      byHand: true,
    },
    expect: { output: null },
  },
];

describe('getOneWalkIdle', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(getOneWalkIdle(thisCase.given)).toEqual(thisCase.expect.output);
    }),
  );
});
