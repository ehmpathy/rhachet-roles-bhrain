import { z } from 'zod';

/**
 * .what = schema for review issue snippet
 * .why = enables code examples in review output
 */
const schemaOfReviewSnippet = z.object({
  lang: z.string(),
  code: z.string(),
});

/**
 * .what = schema for review issue
 * .why = enables structured output from brain.choice.ask
 */
const schemaOfReviewIssue = z.object({
  rule: z.string(),
  title: z.string(),
  description: z.string(),
  locations: z.array(z.string()),
  snippet: schemaOfReviewSnippet,
});

/**
 * .what = schema for review output
 * .why = enables structured output from brain.choice.ask
 */
export const schemaOfReviewOutput = z.object({
  /**
   * .what = one line per rule that bears on the target: `<rule>: <parts checked> — <what was seen>`
   * .why = 🔴 first in the object, so a host writes its look BEFORE its verdict. a host honors
   *        a schema, so the field order is the one lever that needs no support for thought:
   *        a verdict can no longer be the first text written (`isReviewAnswerLookless`)
   */
  look: z.array(z.string()),
  done: z.boolean(),
  blockers: z.array(schemaOfReviewIssue),
  nitpicks: z.array(schemaOfReviewIssue),
});
