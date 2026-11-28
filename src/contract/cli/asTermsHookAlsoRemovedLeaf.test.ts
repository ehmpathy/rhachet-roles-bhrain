import { TERMS_HOOK_DECLARED } from '@src/domain.operations/learn/termsHook/TERMS_HOOK_DECLARED';

import { asTermsHookAlsoRemovedLeaf } from './asTermsHookAlsoRemovedLeaf';

const TOGGLE: string = TERMS_HOOK_DECLARED.author;
const LEARNER = 'repo=bhrain/role=learner';
const SETTINGS = '.claude/settings.json';

const TEST_CASES: {
  description: string;
  given: { authorsRemoved: string[]; settingsShown: string };
  expect: string | null;
}[] = [
  {
    description: 'naught removed: no leaf',
    given: { authorsRemoved: [], settingsShown: SETTINGS },
    expect: null,
  },
  {
    description: 'the old toggle entry: an entry, its author one child row',
    given: { authorsRemoved: [TOGGLE], settingsShown: SETTINGS },
    expect: [
      `   ├─ also removed = an entry of the legacy toggle, from ${SETTINGS}`,
      `   │  └─ by ${TOGGLE}`,
    ].join('\n'),
  },
  {
    description: 'two entries by one author: counted, the author named once',
    given: { authorsRemoved: [LEARNER, LEARNER], settingsShown: SETTINGS },
    expect: [
      `   ├─ also removed = 2 entries of the legacy toggle, from ${SETTINGS}`,
      `   │  └─ by ${LEARNER}`,
    ].join('\n'),
  },
  {
    description:
      'three authors, one without a name: each one row, in order, the absent one in words',
    given: {
      authorsRemoved: [LEARNER, TOGGLE, '(no author)'],
      settingsShown: SETTINGS,
    },
    expect: [
      `   ├─ also removed = 3 entries of the legacy toggle, from ${SETTINGS}`,
      `   │  ├─ by ${LEARNER}`,
      `   │  ├─ by ${TOGGLE}`,
      '   │  └─ with no author',
    ].join('\n'),
  },
];

describe('asTermsHookAlsoRemovedLeaf', () => {
  TEST_CASES.forEach((thisCase) => {
    test(thisCase.description, () => {
      expect(asTermsHookAlsoRemovedLeaf(thisCase.given)).toEqual(
        thisCase.expect,
      );
    });
  });
});
