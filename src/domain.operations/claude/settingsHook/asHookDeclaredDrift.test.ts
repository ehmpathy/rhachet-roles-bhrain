import { TERMS_HOOK_DECLARED } from '@src/domain.operations/learn/termsHook/TERMS_HOOK_DECLARED';

import { asHookDeclaredDrift } from './asHookDeclaredDrift';

const DECLARED = TERMS_HOOK_DECLARED;
const HAND_COPY = {
  command: './node_modules/.bin/rhx learn.domain.terms --when hook.onStop',
};

const TEST_CASES = [
  {
    description: 'no entry found: off',
    given: { found: [] },
    expect: { status: 'off', drift: 0, drifted: [] },
  },
  {
    description: 'the one declared copy, whole: current',
    given: { found: [{ ...DECLARED.hook }] },
    expect: { status: 'current', drift: 0, drifted: [] },
  },
  {
    description: 'no exact match: every entry found is drift',
    given: { found: [HAND_COPY, { ...HAND_COPY, timeout: 9 }] },
    expect: {
      status: 'drifted',
      drift: 2,
      drifted: [HAND_COPY, { ...HAND_COPY, timeout: 9 }],
    },
  },
  {
    description:
      'two byte-identical declared copies: a drift of one, never two',
    given: { found: [{ ...DECLARED.hook }, { ...DECLARED.hook }] },
    expect: { status: 'drifted', drift: 1, drifted: [{ ...DECLARED.hook }] },
  },
  {
    description:
      'the declared copy plus a foreign extra key on another: the other is drift',
    given: { found: [{ ...DECLARED.hook }, { ...DECLARED.hook, extra: true }] },
    expect: {
      status: 'drifted',
      drift: 1,
      drifted: [{ ...DECLARED.hook, extra: true }],
    },
  },
];

describe('asHookDeclaredDrift', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(
        asHookDeclaredDrift({
          found: thisCase.given.found,
          declared: DECLARED,
        }),
      ).toEqual(thisCase.expect);
    }),
  );
});
