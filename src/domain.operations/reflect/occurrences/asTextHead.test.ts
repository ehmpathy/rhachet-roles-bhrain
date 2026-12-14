import { asTextHead } from './asTextHead';

const LONG = 'a'.repeat(100) + ' ' + 'b'.repeat(400);

const TEST_CASES = [
  {
    description: 'a short text at the start has no ellipsis',
    given: { text: 'hello   world', at: 0 },
    expect: 'hello world',
  },
  {
    description: 'an at before the start clamps to the start',
    given: { text: 'hello', at: -50 },
    expect: 'hello',
  },
  {
    description: 'a long text cut at the tail ends in an ellipsis',
    given: { text: 'x'.repeat(500), at: 0 },
    expect: `${'x'.repeat(280)}…`,
  },
  {
    description: 'a match deep in the text leads with an ellipsis',
    given: { text: LONG, at: 150 },
    expect: `…${LONG.slice(70, 350).replace(/\s+/g, ' ').trim()}…`,
  },
  {
    description: 'newlines collapse to one space',
    given: { text: 'a\n\n  b', at: 0 },
    expect: 'a b',
  },
];

describe('asTextHead', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(asTextHead(thisCase.given)).toEqual(thisCase.expect);
    }),
  );
});
