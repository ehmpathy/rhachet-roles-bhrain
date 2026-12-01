import { asTermsHookDriftLeaf } from './asTermsHookDriftLeaf';

const LEARNER = 'repo=bhrain/role=learner';
const TOGGLE = 'toggle=learn.terms.hook/role=learner';
const SETTINGS = '.claude/settings.json';

const TEST_CASES: {
  description: string;
  authors: string[];
  expected: string;
}[] = [
  {
    description:
      'one entry reads as an entry, with the file, the repair, and its author',
    authors: [TOGGLE],
    expected: [
      `   ├─ drift = an entry of the legacy toggle in ${SETTINGS}; any set or del clears the drift`,
      `   │  └─ by ${TOGGLE}`,
    ].join('\n'),
  },
  {
    description:
      'more than one reads as their count, each author once, an absent one in words',
    authors: [LEARNER, TOGGLE, '(no author)'],
    expected: [
      `   ├─ drift = 3 entries of the legacy toggle in ${SETTINGS}; any set or del clears the drift`,
      `   │  ├─ by ${LEARNER}`,
      `   │  ├─ by ${TOGGLE}`,
      '   │  └─ with no author',
    ].join('\n'),
  },
];

describe('asTermsHookDriftLeaf', () => {
  TEST_CASES.forEach((thisCase) => {
    test(thisCase.description, () => {
      expect(
        asTermsHookDriftLeaf({
          authors: thisCase.authors,
          settingsShown: SETTINGS,
        }),
      ).toEqual(thisCase.expected);
    });
  });
});
