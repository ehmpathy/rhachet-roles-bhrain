import { asInstinctTextQuestioned } from './asInstinctTextQuestioned';

const PEER_ASKS: Record<string, unknown>[] = [
  { type: 'user', message: { content: 'an earlier ask?' } },
  { type: 'user', message: { content: 'why did the deploy fail?' } },
  {
    type: 'assistant',
    message: { content: [{ type: 'text', text: 'the token expired.' }] },
  },
  {
    type: 'user',
    isMeta: true,
    message: { content: 'a hook replay, not a human?' },
  },
];

const SEAT_ASKS: Record<string, unknown>[] = [
  { type: 'user', message: { content: 'deploy the stack.' } },
  {
    type: 'assistant',
    message: {
      content: [{ type: 'text', text: 'which stage should i use?' }],
    },
  },
];

const TEST_CASES = [
  {
    description: 'reply: the seat words hold the question the seat asked',
    given: { entries: SEAT_ASKS, filter: 'reply' },
    expect: 'which stage should i use?',
  },
  {
    description: 'exchange: the last peer message alone, never the seat reply',
    given: { entries: SEAT_ASKS, filter: 'exchange' },
    expect: 'deploy the stack.',
  },
  {
    description:
      'exchange: the last human prompt, past a hook replay and an earlier ask',
    given: { entries: PEER_ASKS, filter: 'exchange' },
    expect: 'why did the deploy fail?',
  },
  {
    description: 'exchange: no peer message holds no peer question',
    given: {
      entries: [{ type: 'assistant', message: { content: 'done?' } }],
      filter: 'exchange',
    },
    expect: '',
  },
] as const;

describe('asInstinctTextQuestioned', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(
        asInstinctTextQuestioned({
          entries: [...thisCase.given.entries],
          filter: thisCase.given.filter,
        }),
      ).toEqual(thisCase.expect);
    }),
  );
});
