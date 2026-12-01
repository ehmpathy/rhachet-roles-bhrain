import { asTranscriptEntryOrNull } from './asTranscriptEntryOrNull';

const TEST_CASES = [
  {
    description: 'a whole line parses to its entry',
    given: { line: '{"type":"assistant","uuid":"u1"}' },
    expect: { entry: { type: 'assistant', uuid: 'u1' } },
  },
  {
    description: 'a line cut mid-write reads as torn',
    given: { line: '{"type":"assist' },
    expect: { entry: null },
  },
  {
    description: 'a line that parses to an array is no entry',
    given: { line: '[1,2]' },
    expect: { entry: null },
  },
  {
    description: 'a line that parses to a bare value is no entry',
    given: { line: '42' },
    expect: { entry: null },
  },
];

describe('asTranscriptEntryOrNull', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(asTranscriptEntryOrNull(thisCase.given)).toEqual(
        thisCase.expect.entry,
      );
    }),
  );
});
