import { asParsedLine } from './asParsedLine';

const TEST_CASES = [
  {
    description: 'a json record parses to the record',
    given: '{"type":"user"}',
    expect: { type: 'user' },
  },
  {
    description: 'a half-written line is torn',
    given: '{"type":"us',
    expect: 'torn',
  },
  {
    description: 'a line that is no json is torn',
    given: 'not json at all',
    expect: 'torn',
  },
  {
    description: 'a json value that is no record is null',
    given: '42',
    expect: null,
  },
  {
    description: 'a json null is null',
    given: 'null',
    expect: null,
  },
];

describe('asParsedLine', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(asParsedLine({ line: thisCase.given })).toEqual(thisCase.expect);
    }),
  );
});
