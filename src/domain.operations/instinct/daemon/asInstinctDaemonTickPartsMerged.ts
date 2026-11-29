import type { InstinctDaemonRangeUnlanded } from './InstinctDaemonRangeUnlanded';
import type { InstinctDaemonTickEvent } from './stepInstinctDaemonTick';

/**
 * .what = the events, first-seen marks, and unlanded counts of many walks, merged into one tick's result
 * .why = each session, and each instinct within it, walks on its own; the tick reports them as one
 *        log batch and one map of each kind, in walk order
 *
 * .note = each key carries its session, role, and slug, so two parts never share a key
 */
export const asInstinctDaemonTickPartsMerged = (input: {
  parts: Array<{
    events: InstinctDaemonTickEvent[];
    firstSeen: Record<string, string>;
    unlanded: Record<string, InstinctDaemonRangeUnlanded>;
  }>;
}): {
  events: InstinctDaemonTickEvent[];
  firstSeen: Record<string, string>;
  unlanded: Record<string, InstinctDaemonRangeUnlanded>;
} => ({
  events: input.parts.flatMap((part) => part.events),
  firstSeen: Object.fromEntries(
    input.parts.flatMap((part) => Object.entries(part.firstSeen)),
  ),
  unlanded: Object.fromEntries(
    input.parts.flatMap((part) => Object.entries(part.unlanded)),
  ),
});
