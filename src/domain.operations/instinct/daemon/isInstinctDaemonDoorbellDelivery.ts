/**
 * .what = whether one hook press may deliver the outbox (and so hold the stop), or only watch
 * .why = a stop holds at most once per turn: a stop the harness already continued
 *        (`stop_hook_active`) only presses the doorbell, and its verdicts wait for the next fresh
 *        stop or a clone say. else a seat that answers a hold with a fresh unbacked claim would be
 *        held again, turn after turn (the wish: no infiloops)
 */
export const isInstinctDaemonDoorbellDelivery = (input: {
  when: 'hook.onBoot' | 'hook.onStop';
  isStopHeldBefore: boolean;
}): boolean => input.when === 'hook.onStop' && !input.isStopHeldBefore;
