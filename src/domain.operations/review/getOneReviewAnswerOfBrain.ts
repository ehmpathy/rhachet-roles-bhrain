import type { BrainChoice, ContextBrain } from 'rhachet';
import type { Artifact } from 'rhachet-artifact';
import type { GitFile } from 'rhachet-artifact-git';

import { genBrainOfTwin } from '@src/domain.operations/brain/genBrainOfTwin';
import { asLooklessRetryLine } from '@src/domain.operations/review/asLooklessRetryLine';
import { asOutputLimitRetryLine } from '@src/domain.operations/review/asOutputLimitRetryLine';
import { asReviewBrainCallFault } from '@src/domain.operations/review/asReviewBrainCallFault';
import { asRoleOfSharedPrefix } from '@src/domain.operations/review/asRoleOfSharedPrefix';
import { schemaOfReviewOutput } from '@src/domain.operations/review/schemaOfReviewOutput';
import { withDeadline } from '@src/domain.operations/review/withDeadline';
import { withLooklessBrainRetry } from '@src/domain.operations/review/withLooklessBrainRetry';
import { withOutputLimitBrainRetry } from '@src/domain.operations/review/withOutputLimitBrainRetry';
import { withTransientBrainRetry } from '@src/domain.operations/review/withTransientBrainRetry';

/**
 * .what = the waits between asks of a brain call that faulted transiently
 * .why = a gateway 502/504 tends to clear within seconds; two retries, the second further
 *        out, cure it without a re-arrive. the lane's deadline still bounds all three asks
 */
const DELAYS_OF_TRANSIENT_BRAIN_RETRY = [{ seconds: 10 }, { seconds: 30 }];

/**
 * .what = asks the brain for one review verdict, under the lane's deadline, with each retry
 *         the lane permits — and returns the answer beside every billed ask it did not keep
 * .why = the ask is five policies deep (a deadline, a lookless retry, an output-limit retry,
 *        a transient retry, a fault cast); behind one name, the review tail reads "ask the brain"
 *        rather than a nest to simulate (rule.forbid.decode-friction-in-orchestrators)
 *
 * .note = the order of the nest carries weight:
 *         - the deadline is outermost, so it bounds every ask together, and its `signal`
 *           gates each retry — an abandoned chain bills no new ask
 *         - a transient provider fault (a 5xx, a rate limit, a dropped socket) asks again,
 *           inside that deadline, before it may malfunction the lane
 *         - a reply cut off at the output limit (a think that never ended) asks once more,
 *           inside that deadline, before it may malfunction the lane
 *         - an answer with no look (an empty verdict, too few look lines, too few output
 *           tokens) asks once more, inside that deadline, and only while its `signal` stands; a
 *           second one, or a lapsed deadline, throws `ReviewLooklessError`, deliberately NOT
 *           cast to the lane's brain call fault, so the partition retry never asks a third
 *           time
 *         - any fault that escapes is cast to the lane's brain call fault, except
 *           `ReviewLooklessError`, which escapes as is
 * .note = the re-ask leaves the host (`genBrainOfTwin`): same tier, ordered to meet another host
 *         first; a brain with no twin rides the same slug
 * .note = `faultsSwallowed` is each fault the transient retry swallowed. a socket that closed
 *         mid-stream may close after the provider billed, so the caller weighs each in the
 *         run's spend (`asReviewRunMetricsRealizedOfAsks`)
 */
export const getOneReviewAnswerOfBrain = async (
  input: {
    /** the static head, written as the brief the call rides on (the system prompt) */
    promptHeadBrief: Artifact<typeof GitFile>;
    /** the variable tail of the prompt */
    prompt: string;
    /** the share of the bound this ask may spend */
    timeoutMs: number;
    /** the whole bound, named in the timeout message */
    msOfBound: number;
    /** the rule files the lane grades, which sets the look lines it owes */
    rulesCount: number;
  },
  context: { brain: ContextBrain<BrainChoice> },
) => {
  // gather each fault the transient retry swallows
  // .note = deliberate mutation, in a scoped zone: the retry reports each via `onRetry`
  const faultsSwallowed: { error: unknown }[] = [];

  // ask under the deadline, through both retries
  const { answer, runaways, lookless } = await withDeadline(
    {
      timeoutMs: input.timeoutMs,
      operation: async ({ signal }) => {
        // the twin the re-ask may ride, booted once, or null where none exists
        // .note = a twin that fails to boot is a brain call fault, like one that fails to ask
        // .note = deliberate mutation, in a scoped zone: the boot runs at the first read only, so a
        //         lane that is never re-asked never boots a twin
        const startedAt = Date.now();
        const twinHolder: {
          boot: Promise<ContextBrain<BrainChoice> | null> | null;
        } = { boot: null };
        const getTwin = async (): Promise<ContextBrain<BrainChoice> | null> => {
          twinHolder.boot ??= genBrainOfTwin({ brain: context.brain }).catch(
            (error: unknown) => {
              throw asReviewBrainCallFault({ error });
            },
          );
          return await twinHolder.boot;
        };

        // one ask, through the output-limit retry and the transient retry
        const askOnce = async (ask: { attempt: 1 | 2 }) => {
          if (ask.attempt === 1)
            return await askWith({ brain: context.brain, signal });

          // the re-ask leaves the host where a twin exists; a lookless chain rides the same
          // brain where none does, for a resample is its only hope to look
          const brain = (await getTwin()) ?? context.brain;

          // the re-ask has a deadline of its own, a little inside the lane's, so a lapse in it
          // is a fault of the re-ask and leaves the first answer to its wrapper
          const msLeft = input.timeoutMs - (Date.now() - startedAt);
          return await withDeadline(
            {
              timeoutMs: Math.max(Math.floor(msLeft * 0.95), 1),
              // the chain stops when either deadline lapses, so an abandoned re-ask bills no new ask
              operation: async ({ signal: signalOfReask }) => {
                // .note = deliberate mutation, in a scoped zone: one controller follows both signals
                const linked = new AbortController();
                const stop = (): void => linked.abort();
                if (signal.aborted || signalOfReask.aborted) stop();
                signal.addEventListener('abort', stop, { once: true });
                signalOfReask.addEventListener('abort', stop, { once: true });
                return await askWith({ brain, signal: linked.signal });
              },
            },
            { msOfBound: input.msOfBound },
          ).catch((error: unknown) => {
            // a re-ask that faults may have billed; its fault weighs in the spend, though the
            // first answer is kept, so the record never reads low
            faultsSwallowed.push({ error });
            throw error;
          });
        };
        const askWith = async (ask: {
          brain: ContextBrain<BrainChoice>;
          signal: AbortSignal;
        }) =>
          await withOutputLimitBrainRetry({
            signal: ask.signal,
            onRetry: ({ evidence }) =>
              console.error(asOutputLimitRetryLine({ evidence })),
            operation: async () =>
              await withTransientBrainRetry({
                signal: ask.signal,
                operation: async () =>
                  await ask.brain.brain.choice.ask({
                    // 🔴 the shared constructor, never a literal — a prime poke must send a
                    //    BYTE-IDENTICAL system prompt to warm this round's prefix, and the
                    //    two call sites cannot see each other (`asRoleOfSharedPrefix`)
                    role: asRoleOfSharedPrefix({
                      prefix: input.promptHeadBrief,
                    }),
                    prompt: input.prompt,
                    schema: { output: schemaOfReviewOutput },
                  }),
                delays: DELAYS_OF_TRANSIENT_BRAIN_RETRY,
                onRetry: (event) => void faultsSwallowed.push(event),
              }),
          }).catch((error: unknown) => {
            throw asReviewBrainCallFault({ error });
          });

        // no look, no verdict: a lookless answer is asked once more, then malfunctions
        return await withLooklessBrainRetry({
          rulesCount: input.rulesCount,
          signal,
          canMeetAnotherHost: async () => (await getTwin()) !== null,
          operation: askOnce,
          onRetry: ({ evidence, cause }) =>
            console.error(asLooklessRetryLine({ evidence, cause })),
        });
      },
    },
    { msOfBound: input.msOfBound },
  );

  return { answer, runaways, lookless, faultsSwallowed };
};
