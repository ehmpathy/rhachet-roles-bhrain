import { given, then, when } from 'test-fns';

import { asInstinctDaemonBreakerAfterAsk } from './asInstinctDaemonBreakerAfterAsk';
import type { InstinctDaemonBreaker } from './InstinctDaemonRecord';

const TICK_PRIOR = '2026-11-29T10:00:00.000Z';
const TICK_NOW = '2026-11-29T10:00:15.000Z';

/**
 * .what = a breaker record of a fault count, open flag, and last faulted tick
 */
const genBreaker = (input: {
  faults: number;
  open: boolean;
  faultedAt: string | null;
}): InstinctDaemonBreaker => ({ schema: 1, noticed: [], ...input });

const TEST_CASES: Array<{
  description: string;
  given: {
    breaker: InstinctDaemonBreaker | null;
    outcome: 'clean' | 'fault';
  };
  expect: { faults: number; open: boolean };
}> = [
  {
    description: 'a first fault counts one, still closed',
    given: { breaker: null, outcome: 'fault' },
    expect: { faults: 1, open: false },
  },
  {
    description: 'a fault in a third tick in a row opens it',
    given: {
      breaker: genBreaker({ faults: 2, open: false, faultedAt: TICK_PRIOR }),
      outcome: 'fault',
    },
    expect: { faults: 3, open: true },
  },
  {
    description:
      'a second fault of the same tick adds none, so a burst never opens it',
    given: {
      breaker: genBreaker({ faults: 2, open: false, faultedAt: TICK_NOW }),
      outcome: 'fault',
    },
    expect: { faults: 2, open: false },
  },
  {
    description: 'a clean ask zeroes the count',
    given: {
      breaker: genBreaker({ faults: 2, open: false, faultedAt: TICK_PRIOR }),
      outcome: 'clean',
    },
    expect: { faults: 0, open: false },
  },
  {
    description: 'an open breaker stays open on a clean ask',
    given: {
      breaker: genBreaker({ faults: 3, open: true, faultedAt: TICK_PRIOR }),
      outcome: 'clean',
    },
    expect: { faults: 3, open: true },
  },
];

describe('asInstinctDaemonBreakerAfterAsk', () => {
  TEST_CASES.map((thisCase, index) =>
    given(`[case${index + 1}] ${thisCase.description}`, () => {
      when('[t0] the ask outcome is counted', () => {
        then('the breaker matches', () => {
          const result = asInstinctDaemonBreakerAfterAsk({
            ...thisCase.given,
            faultsToOpen: 3,
            tickAt: TICK_NOW,
          });
          expect({ faults: result.faults, open: result.open }).toEqual(
            thisCase.expect,
          );
        });
      });
    }),
  );
});
