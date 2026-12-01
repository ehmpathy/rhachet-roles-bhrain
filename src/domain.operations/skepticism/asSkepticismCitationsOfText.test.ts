import { asSkepticismCitationsOfText } from './asSkepticismCitationsOfText';

const TEST_CASES = [
  {
    description: 'a text with no citation cites naught',
    given: { text: 'the deploy targets prep.' },
    expect: { citations: [] },
  },
  {
    description: 'one citation names its slug and its line',
    given: { text: 'intro\n  deploys to prep (record: stage-is-prep)  \n' },
    expect: {
      citations: [
        {
          slug: 'stage-is-prep',
          line: 'deploys to prep (record: stage-is-prep)',
        },
      ],
    },
  },
  {
    description:
      'two records on one line are each cited; a repeat is checked once',
    given: {
      text: 'a (record: one) and b (record:two) and a (record: one)',
    },
    expect: {
      citations: [
        {
          slug: 'one',
          line: 'a (record: one) and b (record:two) and a (record: one)',
        },
        {
          slug: 'two',
          line: 'a (record: one) and b (record:two) and a (record: one)',
        },
      ],
    },
  },
  {
    description: 'a cite inside an inline code span is a mention, never a cite',
    given: { text: 'cite it as `(record: stage-is-prep)` beside the claim' },
    expect: { citations: [] },
  },
  {
    description: 'a cite inside a fenced block is a mention, never a cite',
    given: {
      text: 'the form:\n```\ndeploys to prep (record: stage-is-prep)\n```\nthat is all',
    },
    expect: { citations: [] },
  },
  {
    description: 'a placeholder slug is no cite',
    given: { text: 'a reply cites (record: <slug>) or (record: some slug)' },
    expect: { citations: [] },
  },
  {
    description: 'a real cite beside a code span still counts',
    given: {
      text: 'the form is `(record: x)`; prep it is (record: stage-is-prep)',
    },
    expect: {
      citations: [
        {
          slug: 'stage-is-prep',
          line: 'the form is `(record: x)`; prep it is (record: stage-is-prep)',
        },
      ],
    },
  },
];

describe('asSkepticismCitationsOfText', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(asSkepticismCitationsOfText(thisCase.given)).toEqual(
        thisCase.expect.citations,
      );
    }),
  );
});
