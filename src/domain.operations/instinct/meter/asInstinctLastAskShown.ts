import type { InstinctAskMeter } from './InstinctAskMeter';

/**
 * .what = the one-line render of an instinct's last ask, for `get`
 * .why = a faulted ask names its class and headline, so a dead instinct never reads as a quiet
 *        one; an ask that never ran says so
 */
export const asInstinctLastAskShown = (input: {
  last: InstinctAskMeter | null;
}): string => {
  if (!input.last) return 'none yet';
  if (input.last.fault)
    return `${input.last.on}, 💥 faulted: ${input.last.fault.class}: ${input.last.fault.headline}`;
  if (input.last.grade === 'refused') return `${input.last.on}, skipped`;
  return `${input.last.on}, ${input.last.flags ?? 0} flags`;
};
