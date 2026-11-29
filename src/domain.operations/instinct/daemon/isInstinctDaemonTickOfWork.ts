/**
 * .what = whether a tick did work: an ask landed or a say was heard
 * .why = the idle exit counts from the last tick of work; a tick that only watched does not reset it
 */
export const isInstinctDaemonTickOfWork = (input: {
  tickEvents: Array<{ event: string }>;
  sayEvents: Array<{ event: string }>;
}): boolean =>
  input.tickEvents.some((each) => each.event === 'asked') ||
  input.sayEvents.some((each) => each.event === 'said');
