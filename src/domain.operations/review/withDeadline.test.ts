import { getError, given, then, when } from 'test-fns';

import { ReviewTimeoutError } from './ReviewTimeoutError';
import { withDeadline } from './withDeadline';

/**
 * .what = an operation that never settles, so only the deadline ends the race
 */
const asOperationHung = () => () => new Promise<never>(() => undefined);

describe('withDeadline', () => {
  given('[case1] an operation that settles inside the deadline', () => {
    when('[t0] it is raced', () => {
      then('its own value returns', async () => {
        const value = await withDeadline({
          operation: async () => 'done',
          timeoutMs: 1_000,
        });
        expect(value).toEqual('done');
      });
    });
  });

  given('[case2] an operation that outlives the deadline', () => {
    when('[t0] no error factory is passed', () => {
      then('it throws the review timeout, the default', async () => {
        const error = await getError(
          withDeadline({ operation: asOperationHung(), timeoutMs: 10 }),
        );
        expect(error).toBeInstanceOf(ReviewTimeoutError);
      });
    });

    when('[t1] an error factory is passed', () => {
      then('it throws the factory error, with the bound', async () => {
        const error = await getError(
          withDeadline(
            { operation: asOperationHung(), timeoutMs: 10 },
            {
              asError: ({ timeoutMs }) =>
                new Error(`the ask timed out after ${timeoutMs}ms`),
            },
          ),
        );
        expect(error).not.toBeInstanceOf(ReviewTimeoutError);
        expect(error.message).toEqual('the ask timed out after 10ms');
      });
    });

    when('[t2] the deadline passes', () => {
      then('the signal the operation holds is aborted', async () => {
        const seen: { signal: AbortSignal | null } = { signal: null };
        await getError(
          withDeadline({
            operation: ({ signal }) => {
              seen.signal = signal;
              return new Promise<never>(() => undefined);
            },
            timeoutMs: 10,
          }),
        );
        expect(seen.signal?.aborted).toBe(true);
      });
    });
  });
});
