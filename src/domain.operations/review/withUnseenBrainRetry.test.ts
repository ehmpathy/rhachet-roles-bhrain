import { MalfunctionError, UnexpectedCodePathError } from 'helpful-errors';
import { getError, given, then, when } from 'test-fns';

import { ReviewBrainCallError } from '@src/domain.operations/review/ReviewBrainCallError';
import { ReviewTimeoutError } from '@src/domain.operations/review/ReviewTimeoutError';
import { ReviewUnseenError } from '@src/domain.operations/review/ReviewUnseenError';
import { withUnseenBrainRetry } from '@src/domain.operations/review/withUnseenBrainRetry';

const asAnswer = (input: {
  seen: string[];
  blockers: unknown[];
  tokensOutput: number;
}) => ({
  answer: {
    output: {
      seen: input.seen,
      blockers: input.blockers,
      nitpicks: [],
    },
    metrics: { size: { tokens: { output: input.tokensOutput } } },
    supply: { provider: 'PrimaLabs', generationId: 'gen-1' },
  },
  runaways: [],
});

const LOOKLESS = asAnswer({ seen: [], blockers: [], tokensOutput: 17 });
const LOOKED = asAnswer({
  seen: ['a: x — y'],
  blockers: [],
  tokensOutput: 400,
});

/**
 * an operation that answers each ask in order, and counts the asks
 * .note = deliberate mutation: the counter is the witness that the retry asked again.
 *         an ask past the scripted answers fails loud, never answers by default
 */
const asOperation = (answers: (typeof LOOKLESS)[]) => {
  const calls = { count: 0, attempts: [] as number[] };
  const operation = async (input: { attempt: 1 | 2 }) => {
    calls.attempts.push(input.attempt);
    const answer = answers[calls.count++];
    if (!answer)
      UnexpectedCodePathError.throw(
        `asked ${calls.count} times, but only ${answers.length} answers are scripted`,
      );
    return answer;
  };
  return { calls, operation };
};

const THOUGHTLESS = {
  ...LOOKED,
  answer: {
    ...LOOKED.answer,
    metrics: { size: { tokens: { output: 400, thought: 0 } } },
  },
};

/**
 * .what = one scene of the retry: a given that names the scene, a when that runs the retry,
 *         and a then that proves it
 * .note = deliberate mutation: the counter numbers each scene in file order
 */
const SCENES = { count: 0 };
const scene = (description: string, prove: () => Promise<void>) => {
  const label = `[case${++SCENES.count}] ${description}`;
  given(label, () => {
    when('[t0] the retry runs', () => {
      then('it proves the scene', prove);
    });
  });
};

describe('withUnseenBrainRetry', () => {
  scene(
    'a first answer that looked but reports 0 thought is asked again',
    async () => {
      const { calls, operation } = asOperation([THOUGHTLESS, LOOKED]);
      const result = await withUnseenBrainRetry({
        rulesCount: 1,
        signal: null,
        canMeetAnotherHost: async () => true,
        operation,
        onRetry: () => {},
      });
      expect(calls.attempts).toEqual([1, 2]);
      expect(result.unseen).toHaveLength(1);
      expect(result.unseen[0]?.cause).toEqual('thoughtless');
    },
  );

  scene(
    'a 0-thought first answer that named a blocker is kept, never asked again',
    async () => {
      const NAMED = {
        ...THOUGHTLESS,
        answer: {
          ...THOUGHTLESS.answer,
          output: { ...THOUGHTLESS.answer.output, blockers: ['a blocker'] },
        },
      };
      const { calls, operation } = asOperation([NAMED]);
      const result = await withUnseenBrainRetry({
        rulesCount: 1,
        signal: null,
        canMeetAnotherHost: async () => true,
        operation,
        onRetry: () => {},
      });
      expect(calls.count).toEqual(1);
      expect(result.answer.output.blockers).toEqual(['a blocker']);
      expect(result.unseen).toEqual([]);
    },
  );

  scene('a first answer that looked is counted, with no re-ask', async () => {
    const { calls, operation } = asOperation([LOOKED]);
    const result = await withUnseenBrainRetry({
      rulesCount: 1,
      signal: null,
      canMeetAnotherHost: async () => true,
      operation,
      onRetry: () => {},
    });
    expect(calls.count).toEqual(1);
    expect(result.unseen).toEqual([]);
  });

  scene(
    'a unseen first answer is asked again, and the second is counted',
    async () => {
      const { calls, operation } = asOperation([LOOKLESS, LOOKED]);
      // .note = deliberate mutation, in a scoped zone: `onRetry` reports each retry via push
      const events: unknown[] = [];
      const result = await withUnseenBrainRetry({
        rulesCount: 1,
        signal: null,
        canMeetAnotherHost: async () => true,
        operation,
        onRetry: (event) => void events.push(event),
      });
      expect(calls.count).toEqual(2);
      expect(calls.attempts).toEqual([1, 2]);
      expect(events).toHaveLength(1);
      expect(result.answer.output.seen).toEqual(['a: x — y']);
      expect(result.unseen).toEqual([
        {
          evidence: {
            provider: 'PrimaLabs',
            generationId: 'gen-1',
            tokensOutput: 17,
            time: null,
          },
          cause: 'unseen',
        },
      ]);
    },
  );

  scene(
    'a unseen second answer malfunctions, and names both asks',
    async () => {
      const { calls, operation } = asOperation([LOOKLESS, LOOKLESS]);
      const error = await getError(
        withUnseenBrainRetry({
          rulesCount: 1,
          signal: null,
          canMeetAnotherHost: async () => true,
          operation,
          onRetry: () => {},
        }),
      );
      expect(calls.count).toEqual(2);
      expect(error).toBeInstanceOf(MalfunctionError);
      expect(error.message).toContain('answered with naught seen');
      if (!(error instanceof MalfunctionError)) throw error;
      expect(error.metadata?.asks).toHaveLength(2);
    },
  );

  scene('an answer that names a blocker is never asked again', async () => {
    const { calls, operation } = asOperation([
      asAnswer({ seen: [], blockers: [{}], tokensOutput: 17 }),
    ]);
    await withUnseenBrainRetry({
      rulesCount: 4,
      signal: null,
      canMeetAnotherHost: async () => true,
      operation,
      onRetry: () => {},
    });
    expect(calls.count).toEqual(1);
  });

  scene(
    'a unseen answer that lands after the deadline bills no new ask',
    async () => {
      const { calls, operation } = asOperation([LOOKLESS, LOOKED]);
      const controller = new AbortController();
      controller.abort();
      const error = await getError(
        withUnseenBrainRetry({
          rulesCount: 1,
          signal: controller.signal,
          canMeetAnotherHost: async () => true,
          operation,
          onRetry: () => {},
        }),
      );
      expect(calls.count).toEqual(1);
      expect(error).toBeInstanceOf(ReviewUnseenError);
      expect(error.message).toMatchSnapshot();
    },
  );
  scene(
    'a lapsed deadline keeps the first answer and bills no new ask',
    async () => {
      const { calls, operation } = asOperation([THOUGHTLESS, LOOKED]);
      const controller = new AbortController();
      controller.abort();
      const result = await withUnseenBrainRetry({
        rulesCount: 1,
        signal: controller.signal,
        canMeetAnotherHost: async () => true,
        operation,
        onRetry: () => {},
      });
      expect(calls.count).toEqual(1);
      expect(result.answer).toBe(THOUGHTLESS.answer);
      expect(result.unseen).toEqual([]);
    },
  );

  scene(
    'a twin that faults on a brain call keeps the first answer',
    async () => {
      const calls = { count: 0 };
      const result = await withUnseenBrainRetry({
        rulesCount: 1,
        signal: null,
        canMeetAnotherHost: async () => true,
        operation: async () => {
          if (calls.count++ === 0) return THOUGHTLESS;
          throw new ReviewBrainCallError({ error: new Error('twin down') });
        },
        onRetry: () => {},
      });
      expect(calls.count).toEqual(2);
      expect(result.answer).toBe(THOUGHTLESS.answer);
      expect(result.unseen).toEqual([]);
    },
  );

  scene('any other fault of the twin rethrows', async () => {
    const calls = { count: 0 };
    const error = await getError(
      withUnseenBrainRetry({
        rulesCount: 1,
        signal: null,
        canMeetAnotherHost: async () => true,
        operation: async () => {
          if (calls.count++ === 0) return THOUGHTLESS;
          throw new UnexpectedCodePathError('boom');
        },
        onRetry: () => {},
      }),
    );
    expect(error).toBeInstanceOf(UnexpectedCodePathError);
  });

  scene(
    'a unseen second answer keeps the first, and bills the second',
    async () => {
      const { calls, operation } = asOperation([THOUGHTLESS, LOOKLESS]);
      const result = await withUnseenBrainRetry({
        rulesCount: 1,
        signal: null,
        canMeetAnotherHost: async () => true,
        operation,
        onRetry: () => {},
      });
      expect(calls.count).toEqual(2);
      expect(result.answer).toBe(THOUGHTLESS.answer);
      expect(result.unseen).toHaveLength(1);
      expect(result.unseen[0]?.cause).toEqual('unseen');
    },
  );

  scene(
    'a thoughtless first answer with no other host is kept, with one ask',
    async () => {
      const { calls, operation } = asOperation([THOUGHTLESS]);
      const events: unknown[] = [];
      const result = await withUnseenBrainRetry({
        rulesCount: 1,
        signal: null,
        canMeetAnotherHost: async () => false,
        operation,
        onRetry: (event) => void events.push(event),
      });
      expect(calls.count).toEqual(1);
      expect(events).toEqual([]);
      expect(result.answer).toBe(THOUGHTLESS.answer);
    },
  );

  scene(
    'a unseen first answer is asked again, though no other host is met',
    async () => {
      const { calls, operation } = asOperation([LOOKLESS, LOOKED]);
      const result = await withUnseenBrainRetry({
        rulesCount: 1,
        signal: null,
        canMeetAnotherHost: async () => false,
        operation,
        onRetry: () => {},
      });
      expect(calls.count).toEqual(2);
      expect(result.answer.output.seen).toEqual(['a: x — y']);
    },
  );

  scene(
    'a twin that faults to boot keeps the thoughtless first answer, with one ask',
    async () => {
      const { calls, operation } = asOperation([THOUGHTLESS]);
      const result = await withUnseenBrainRetry({
        rulesCount: 1,
        signal: null,
        canMeetAnotherHost: async () => {
          throw new ReviewBrainCallError({ error: new Error('boot fault') });
        },
        operation,
        onRetry: () => {},
      });
      expect(calls.count).toEqual(1);
      expect(result.answer).toBe(THOUGHTLESS.answer);
    },
  );

  scene('a fault of another class at the twin boot rethrows', async () => {
    const { operation } = asOperation([THOUGHTLESS]);
    const error = await getError(
      withUnseenBrainRetry({
        rulesCount: 1,
        signal: null,
        canMeetAnotherHost: async () => {
          throw new UnexpectedCodePathError('boom');
        },
        operation,
        onRetry: () => {},
      }),
    );
    expect(error).toBeInstanceOf(UnexpectedCodePathError);
  });

  scene(
    'a re-ask that lapses its deadline keeps the thoughtless first answer',
    async () => {
      const calls = { count: 0 };
      const result = await withUnseenBrainRetry({
        rulesCount: 1,
        signal: null,
        canMeetAnotherHost: async () => true,
        operation: async () => {
          if (calls.count++ === 0) return THOUGHTLESS;
          throw new ReviewTimeoutError({ timeoutMs: 1 });
        },
        onRetry: () => {},
      });
      expect(calls.count).toEqual(2);
      expect(result.answer).toBe(THOUGHTLESS.answer);
    },
  );
});
