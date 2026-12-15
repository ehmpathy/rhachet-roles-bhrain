/**
 * .what = the outcome of a walk hook toggle, from the state before and the state asked for
 * .why = `set on` and `set off` converge: each names whether aught changed, in four words
 */
export const asWalkHookToggleOutcome = (input: {
  isOn: boolean;
  isOnBefore: boolean;
}): 'already on' | 'already off' | 'turned on' | 'turned off' => {
  if (input.isOn === input.isOnBefore)
    return input.isOn ? 'already on' : 'already off';
  return input.isOn ? 'turned on' : 'turned off';
};
