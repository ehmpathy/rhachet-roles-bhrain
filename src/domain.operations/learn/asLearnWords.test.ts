import { asLearnWords } from './asLearnWords';

const TEST_CASES = [
  {
    description: 'words are lowercased and kept in order',
    given: { text: 'The Quick BROWN fox' },
    expect: { output: ['the', 'quick', 'brown', 'fox'] },
  },
  {
    description: 'words under three chars are dropped',
    given: { text: 'a to be or not' },
    expect: { output: ['not'] },
  },
  {
    description: 'repeats are kept',
    given: { text: 'check check check' },
    expect: { output: ['check', 'check', 'check'] },
  },
  {
    description: 'punctuation splits words; digits count as word chars',
    given: { text: 'v2-api, fix_it! 404' },
    expect: { output: ['api', 'fix', '404'] },
  },
  {
    description: 'a text with no word of three chars: empty list, not null',
    given: { text: '-- !! ab' },
    expect: { output: [] },
  },
  {
    description: 'an empty text: empty list',
    given: { text: '' },
    expect: { output: [] },
  },
];

describe('asLearnWords', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(asLearnWords(thisCase.given)).toEqual(thisCase.expect.output);
    }),
  );
});
