import { isReflectionLive } from './isReflectionLive';
import { REFLECT_RULES } from './REFLECT_RULES';
import type { Reflection } from './Reflection';

const asReflection = (input: {
  stalls: number;
  closedAt: string | null;
}): Reflection => ({
  slug: 'demo',
  about: 'a demo correction',
  file: null,
  openedAt: new Date('2026-11-27').toISOString(),
  openedTurn: 0,
  stalls: input.stalls,
  depths: [],
  wides: [],
  closedAt: input.closedAt,
});

const TEST_CASES = [
  {
    description: 'an open reflection with no stalls is live',
    given: { stalls: 0, closedAt: null },
    expect: true,
  },
  {
    description: 'an open reflection at the stall cap is still live',
    given: { stalls: REFLECT_RULES.stallsMax, closedAt: null },
    expect: true,
  },
  {
    description: 'an open reflection one past the cap is dormant',
    given: { stalls: REFLECT_RULES.stallsMax + 1, closedAt: null },
    expect: false,
  },
  {
    description: 'a closed reflection is never live',
    given: { stalls: 0, closedAt: new Date('2026-11-27').toISOString() },
    expect: false,
  },
];

describe('isReflectionLive', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(
        isReflectionLive({ reflection: asReflection(thisCase.given) }),
      ).toEqual(thisCase.expect);
    }),
  );
});
