import { z } from 'zod';

/**
 * .what = the reply shape an instinct must return
 * .why = a capped shape bounds the output tokens an ask can spend, and the parse fails loud on
 *        an oversize reply, never silent. at most 3 concerns; each claim a verbatim quote
 */
export const INSTINCT_CONCERNS_SCHEMA = z.object({
  concerns: z
    .array(
      z.object({
        claim: z.string().max(210),
        concern: z.string().max(210),
      }),
    )
    .max(3),
});

export type InstinctConcerns = z.infer<typeof INSTINCT_CONCERNS_SCHEMA>;
