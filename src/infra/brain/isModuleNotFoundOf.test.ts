import { isModuleNotFoundOf } from './isModuleNotFoundOf';

const asNotFoundFault = (input: { name: string }): Error =>
  Object.assign(new Error(`Cannot find module '${input.name}'`), {
    code: 'MODULE_NOT_FOUND',
  });

const TEST_CASES = [
  {
    description: 'a not-found of the named module itself reads as absent',
    given: {
      error: asNotFoundFault({ name: 'rhachet-brains-anthropic' }),
      name: 'rhachet-brains-anthropic',
    },
    expect: { output: true },
  },
  {
    description: 'a not-found of another module is not this module absent',
    given: {
      error: asNotFoundFault({ name: 'some-other-package' }),
      name: 'rhachet-brains-anthropic',
    },
    expect: { output: false },
  },
  {
    description: 'a fault with no MODULE_NOT_FOUND code is not absence',
    given: {
      error: new Error("Cannot find module 'rhachet-brains-anthropic'"),
      name: 'rhachet-brains-anthropic',
    },
    expect: { output: false },
  },
  {
    description: 'a thrown non-error is not absence',
    given: { error: 'boom', name: 'rhachet-brains-anthropic' },
    expect: { output: false },
  },
];

describe('isModuleNotFoundOf', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(isModuleNotFoundOf(thisCase.given)).toEqual(
        thisCase.expect.output,
      );
    }),
  );
});
