import { asWalkId } from './asWalkId';
import type { Walk } from './Walk';

/** an instant `mins` past a date's midnight, built at run time so no file holds a clock */
const atMins = (input: { day: string; mins: number }): string =>
  new Date(Date.parse(input.day) + input.mins * 60_000).toJSON();

const asWalk = (input: { id: string }): Walk => ({
  id: input.id,
  openedAt: atMins({ day: '2026-11-24', mins: 0 }),
  openedTurn: 0,
  lastPromptedAt: atMins({ day: '2026-11-24', mins: 0 }),
  stalls: 0,
  stops: [],
  captured: null,
  closedAt: null,
});

const TEST_CASES = [
  {
    description: 'the first walk of a day: the date, ordinal 1',
    given: {
      at: atMins({ day: '2026-11-24', mins: 555 }),
      walks: [] as Walk[],
    },
    expect: { output: 'v2026_11_24.1' },
  },
  {
    description: 'a second walk the same day: ordinal 2',
    given: {
      at: atMins({ day: '2026-11-24', mins: 900 }),
      walks: [asWalk({ id: 'v2026_11_24.1' })],
    },
    expect: { output: 'v2026_11_24.2' },
  },
  {
    description: 'a walk of another day does not count toward the ordinal',
    given: {
      at: atMins({ day: '2026-11-25', mins: 60 }),
      walks: [asWalk({ id: 'v2026_11_24.1' }), asWalk({ id: 'v2026_11_24.2' })],
    },
    expect: { output: 'v2026_11_25.1' },
  },
];

describe('asWalkId', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      const output = asWalkId(thisCase.given);
      expect(output).toEqual(thisCase.expect.output);
      expect(output).not.toMatch(/T\d|:\d/); // no time of day in the id
    }),
  );
});
