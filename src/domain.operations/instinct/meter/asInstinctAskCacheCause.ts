import { MINUTES_OF_CACHE_REACH } from '@src/domain.operations/review/MINUTES_OF_CACHE_REACH';

import type { InstinctAskMeter } from './InstinctAskMeter';

/**
 * .what = why a metered ask read naught from the cache, or null where it read some or is unmetered
 * .why = a 0% cache rate has three causes a fix must tell apart:
 *        - `cold`: no earlier ask in the trail sent this prefix, so no cache could hold it
 *        - `lapsed`: the last ask that sent it was past the cache reach, so the copy expired
 *        - `missed`: an ask sent it within reach, and still no read; the prefix or the route drifted
 *
 * .note = the prefix is named by the hash of its briefs, so a brief edit is a new prefix: `cold`
 */
export const asInstinctAskCacheCause = (input: {
  ask: InstinctAskMeter;
  asksBefore: InstinctAskMeter[];
}): 'cold' | 'lapsed' | 'missed' | null => {
  const { ask } = input;
  if (ask.grade !== 'metered' || !ask.tokens || !ask.prefix) return null;
  if (ask.tokens.inputCacheRead > 0) return null;

  // the last earlier ask that sent the same prefix to a brain
  const sha256 = ask.prefix.sha256;
  const prior = input.asksBefore
    .filter(
      (one) =>
        one.grade !== 'refused' &&
        one.prefix?.sha256 === sha256 &&
        one.mintedAt < ask.mintedAt,
    )
    .at(-1);
  if (!prior) return 'cold';
  const minutes =
    (new Date(ask.mintedAt).getTime() - new Date(prior.mintedAt).getTime()) /
    60_000;
  return minutes > MINUTES_OF_CACHE_REACH ? 'lapsed' : 'missed';
};
