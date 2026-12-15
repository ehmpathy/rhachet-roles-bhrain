import { getOneWalkLastClosedAt } from './getOneWalkLastClosedAt';
import type { Walk } from './Walk';

const asWalk = (input: { id: string; closedAt: string | null }): Walk => ({
  id: input.id,
  openedAt: '2026-11-20',
  openedTurn: 0,
  lastPromptedAt: '2026-11-20',
  stalls: 0,
  stops: [],
  captured: null,
  closedAt: input.closedAt,
});

const TEST_CASES = [
  { description: 'no walks: null', given: [], expect: null },
  {
    description: 'only an open walk: null',
    given: [asWalk({ id: 'v2026_11_20.1', closedAt: null })],
    expect: null,
  },
  {
    description: 'the latest close wins, whatever the list order',
    given: [
      asWalk({ id: 'v2026_11_22.1', closedAt: '2026-11-22' }),
      asWalk({ id: 'v2026_11_20.1', closedAt: '2026-11-20' }),
      asWalk({ id: 'v2026_11_23.1', closedAt: null }),
    ],
    expect: '2026-11-22',
  },
];

describe('getOneWalkLastClosedAt', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(getOneWalkLastClosedAt({ walks: thisCase.given })).toEqual(
        thisCase.expect,
      );
    }),
  );
});
