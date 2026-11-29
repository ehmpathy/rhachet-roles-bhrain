import { MINUTES_OF_INSTINCT_CACHE_REACH } from '../MINUTES_OF_INSTINCT_CACHE_REACH';

/**
 * .what = the flush rule's defaults
 * .why = a turn is held 2 min short of the instinct brain's cache reach, so the shared judge prefix
 *        stays warm (`MINUTES_OF_INSTINCT_CACHE_REACH`); 30k tokens bounds one ask (vision q5).
 *        chars at 4 a token, the ratio the review meter and `estimateTokenCount` read at too
 */
export const INSTINCT_DAEMON_FLUSH = {
  reachMs: (MINUTES_OF_INSTINCT_CACHE_REACH - 2) * 60_000,
  capChars: 30_000 * 4,
} as const;
