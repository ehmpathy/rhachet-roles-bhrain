import type * as BrainsAnthropic from 'rhachet-brains-anthropic';

import { getOneBrainsAnthropicModuleOrNull } from './getOneBrainsAnthropicModuleOrNull';

/**
 * .what = the anthropic repl registered under one slug, or null when none is
 * .why = the instinct asks one repl by its tier slug; the lookup is named once, so each caller
 *        reads which brain it holds, and an unregistered slug is the caller's to name
 * .note = the brains package is the consumer's to install; where it is absent, no repl is
 *         registered, so the caller names the fault rather than crash at import
 */
export const getOneBrainReplOfAnthropic = (input: {
  slug: string;
}):
  | ReturnType<typeof BrainsAnthropic.getBrainReplsByAnthropic>[number]
  | null =>
  getOneBrainsAnthropicModuleOrNull()
    ?.getBrainReplsByAnthropic()
    .find((repl) => repl.slug === input.slug) ?? null;
