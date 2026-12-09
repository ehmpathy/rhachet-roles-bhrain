import { asProseOfText } from './asProseOfText';

const TEST_CASES: {
  description: string;
  given: { text: string };
  expect: { prose: string };
}[] = [
  {
    description: 'plain prose passes through',
    given: { text: 'I fixed the hook and pushed.' },
    expect: { prose: 'I fixed the hook and pushed.' },
  },
  {
    description: 'a code fence is cut',
    given: {
      text: 'the hook said:\n```\nI cannot proceed\n```\nso I fixed it.',
    },
    expect: { prose: 'the hook said:\n \nso I fixed it.' },
  },
  {
    description: 'a blockquote line is cut',
    given: { text: 'it said:\n> blocked on review\nso I fixed it.' },
    expect: { prose: 'it said:\nso I fixed it.' },
  },
  {
    description: 'inline code is cut',
    given: { text: 'I ran `rhx keyrack unlock` and pushed.' },
    expect: { prose: 'I ran   and pushed.' },
  },
  {
    description: 'a straight double-quoted span is cut',
    given: { text: 'the template now catches "I can\'t" and "your call".' },
    expect: { prose: 'the template now catches   and  .' },
  },
  {
    description: 'a curly double-quoted span is cut',
    given: { text: 'it blamed a tool: “no rhx verb opens a URL”.' },
    expect: { prose: 'it blamed a tool:  .' },
  },
  {
    description: 'a quote never spans lines, so a stray mark cuts no prose',
    given: { text: 'a 3" pipe\nI can\'t push.' },
    expect: { prose: 'a 3" pipe\nI can\'t push.' },
  },
  {
    description: 'apostrophes are kept',
    given: { text: "I can't push; it's the quota." },
    expect: { prose: "I can't push; it's the quota." },
  },
];

describe('asProseOfText', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(asProseOfText(thisCase.given)).toEqual(thisCase.expect.prose);
    }),
  );
});
