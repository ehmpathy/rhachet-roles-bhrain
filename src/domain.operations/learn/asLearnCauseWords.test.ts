import { asLearnCauseWords } from './asLearnCauseWords';

const TEST_CASES = [
  {
    description: 'keeps words of 3+ letters, lowercased',
    given: { text: 'The Send Verb prints a success line' },
    expect: { words: ['send', 'verb', 'prints', 'success', 'line'] },
  },
  {
    description: 'cuts glue words, which carry no cause',
    given: { text: 'because the order was sent and then it was read' },
    expect: { words: ['order', 'sent', 'read'] },
  },
  {
    description: 'drops words of under 3 letters, and punctuation',
    given: { text: 'a pr, is it ok? no.' },
    expect: { words: [] },
  },
  {
    description: 'keeps each word once',
    given: { text: 'cue, cue, and the cue again' },
    expect: { words: ['cue', 'again'] },
  },
];

describe('asLearnCauseWords', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect([...asLearnCauseWords(thisCase.given)]).toEqual(
        thisCase.expect.words,
      );
    }),
  );
});
