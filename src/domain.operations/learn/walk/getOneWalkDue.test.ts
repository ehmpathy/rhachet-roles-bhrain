import { getOneWalkDue } from './getOneWalkDue';
import type { Walk, WalkActivity } from './Walk';

const NOW = Date.parse('2026-11-24') + 720 * 60_000;
const minsAgo = (mins: number): string =>
  new Date(NOW - mins * 60000).toISOString();

const asActivity = (fields: Partial<WalkActivity>): WalkActivity => ({
  firstSeenAt: null,
  lastStopAt: null,
  promptAt: null,
  idleBeforeMins: null,
  ...fields,
});

const asWalkClosed = (closedMinsAgo: number): Walk => ({
  id: 'v2026_11_24.1',
  openedAt: minsAgo(closedMinsAgo + 5),
  openedTurn: 0,
  lastPromptedAt: minsAgo(closedMinsAgo + 5),
  stalls: 0,
  stops: [],
  captured: null,
  closedAt: minsAgo(closedMinsAgo),
});

const CADENCE = { everyMins: 180, idleMins: 10 };

const TEST_CASES = [
  {
    description: 'the hooks off: not due whatever the record, the toggle named',
    given: {
      activity: asActivity({
        firstSeenAt: minsAgo(240),
        lastStopAt: minsAgo(30),
      }),
      walks: [],
      byHand: true,
      isHooksOn: false,
    },
    expected: { due: false, whyHas: 'learn.via.walk.hook set on' },
  },
  {
    description:
      'no baseline with the hooks on: never seen, never walked — not due, wait a turn',
    given: { activity: asActivity({}), walks: [], byHand: true },
    expected: { due: false, whyHas: 'wait a turn' },
  },
  {
    description: '4h since first seen, 30m since the last Stop, by hand — due',
    given: {
      activity: asActivity({
        firstSeenAt: minsAgo(240),
        lastStopAt: minsAgo(30),
      }),
      walks: [],
      byHand: true,
    },
    expected: { due: true, whyHas: 'idle 30m' },
  },
  {
    description:
      'the same seat via a hook, with no prompt recorded — idle unknown, not due',
    given: {
      activity: asActivity({
        firstSeenAt: minsAgo(240),
        lastStopAt: minsAgo(30),
      }),
      walks: [],
      byHand: false,
    },
    expected: { due: false, whyHas: 'idle unknown' },
  },
  {
    description: '2h since first seen — under the interval, not due',
    given: {
      activity: asActivity({
        firstSeenAt: minsAgo(120),
        lastStopAt: minsAgo(30),
      }),
      walks: [],
      byHand: true,
    },
    expected: { due: false, whyHas: 'under the 3h' },
  },
  {
    description:
      'a recorded prompt gap of 50m rules over the time since the Stop — due',
    given: {
      activity: asActivity({
        firstSeenAt: minsAgo(240),
        lastStopAt: minsAgo(50),
        promptAt: minsAgo(0),
        idleBeforeMins: 50,
      }),
      walks: [],
      byHand: false,
    },
    expected: { due: true, whyHas: 'the gap before this turn began' },
  },
  {
    description: 'a recorded prompt gap of 3m — not due',
    given: {
      activity: asActivity({
        firstSeenAt: minsAgo(240),
        lastStopAt: minsAgo(50),
        promptAt: minsAgo(0),
        idleBeforeMins: 3,
      }),
      walks: [],
      byHand: false,
    },
    expected: { due: false, whyHas: 'idle only 3m' },
  },
  {
    description:
      'a walk closed 1h ago holds the next off, whatever the first activity',
    given: {
      activity: asActivity({
        firstSeenAt: minsAgo(600),
        lastStopAt: minsAgo(30),
      }),
      walks: [asWalkClosed(60)],
      byHand: true,
    },
    expected: { due: false, whyHas: 'since the last walk' },
  },
];

describe('getOneWalkDue', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      const result = getOneWalkDue({
        isHooksOn: true,
        ...thisCase.given,
        now: NOW,
        ...CADENCE,
      });
      expect(result.due).toEqual(thisCase.expected.due);
      expect(result.why).toContain(thisCase.expected.whyHas);
      // the verdict line puts the why after its own colon, so the why opens no label of its own
      expect(result.why).not.toMatch(/^[^(:]*:/);
    }),
  );
});
