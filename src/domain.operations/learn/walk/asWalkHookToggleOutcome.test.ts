import { asWalkHookToggleOutcome } from './asWalkHookToggleOutcome';

const TEST_CASES = [
  {
    description: 'on over on',
    given: { isOn: true, isOnBefore: true },
    expect: { output: 'already on' },
  },
  {
    description: 'off over off',
    given: { isOn: false, isOnBefore: false },
    expect: { output: 'already off' },
  },
  {
    description: 'on over off',
    given: { isOn: true, isOnBefore: false },
    expect: { output: 'turned on' },
  },
  {
    description: 'off over on',
    given: { isOn: false, isOnBefore: true },
    expect: { output: 'turned off' },
  },
];

describe('asWalkHookToggleOutcome', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(asWalkHookToggleOutcome(thisCase.given)).toEqual(
        thisCase.expect.output,
      );
    }),
  );
});
