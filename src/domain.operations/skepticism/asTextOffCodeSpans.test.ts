import { asTextOffCodeSpans } from './asTextOffCodeSpans';

const TEST_CASES = [
  {
    description: 'a plain line is its own prose',
    given: 'read the log',
    expect: [{ line: 'read the log', prose: 'read the log' }],
  },
  {
    description: 'an inline code span is cut from the prose, kept on the line',
    given: 'see `a.md` and `b.md` here',
    expect: [{ line: 'see `a.md` and `b.md` here', prose: 'see  and  here' }],
  },
  {
    description: 'a fenced block and its fence lines carry no prose',
    given: 'before\n```ts\nconst x = 1;\n```\nafter',
    expect: [
      { line: 'before', prose: 'before' },
      { line: 'after', prose: 'after' },
    ],
  },
  {
    description: 'a tilde fence counts too, even indented',
    given: '  ~~~\nhidden\n  ~~~\nshown',
    expect: [{ line: 'shown', prose: 'shown' }],
  },
  {
    description: 'an unclosed fence hides the rest of the text',
    given: 'shown\n```\nhidden\nhidden too',
    expect: [{ line: 'shown', prose: 'shown' }],
  },
];

describe('asTextOffCodeSpans', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(asTextOffCodeSpans({ text: thisCase.given })).toEqual(
        thisCase.expect,
      );
    }),
  );
});
