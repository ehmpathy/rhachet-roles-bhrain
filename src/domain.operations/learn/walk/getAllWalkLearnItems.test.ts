import { getAllWalkLearnItems } from './getAllWalkLearnItems';

const TEST_CASES = [
  {
    description: 'one tagged item per line lands, tag lowercased',
    given: {
      say: 'Prevent: a crew sat parked a day\nprotect: one record per turn',
    },
    expected: {
      items: [
        { tag: 'prevent', text: 'a crew sat parked a day' },
        { tag: 'protect', text: 'one record per turn' },
      ],
      untagged: [],
    },
  },
  {
    description:
      'the bracket form, two items on one line split at the `;` before a tag',
    given: {
      say: '[prevent] a crew sat parked; [protect] one record per turn',
    },
    expected: {
      items: [
        { tag: 'prevent', text: 'a crew sat parked' },
        { tag: 'protect', text: 'one record per turn' },
      ],
      untagged: [],
    },
  },
  {
    description:
      'a line with no tag, and the old `repair:` tag, are both untagged',
    given: { say: 'the crew was slow\nrepair: the prompt sat unread' },
    expected: {
      items: [],
      untagged: ['the crew was slow', 'repair: the prompt sat unread'],
    },
  },
  {
    description: 'a `;` with no tag after it stays inside one item',
    given: { say: 'prevent: slow; then slower' },
    expected: {
      items: [{ tag: 'prevent', text: 'slow; then slower' }],
      untagged: [],
    },
  },
  {
    description: 'blank lines are no items',
    given: { say: '\n\nprotect: keep the turn gate\n\n' },
    expected: {
      items: [{ tag: 'protect', text: 'keep the turn gate' }],
      untagged: [],
    },
  },
];

describe('getAllWalkLearnItems', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(getAllWalkLearnItems(thisCase.given)).toEqual(thisCase.expected);
    }),
  );
});
