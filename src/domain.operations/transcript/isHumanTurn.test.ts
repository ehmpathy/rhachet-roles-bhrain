import { isHumanTurn } from './isHumanTurn';

const TEST_CASES: {
  description: string;
  given: Parameters<typeof isHumanTurn>[0];
  expect: boolean;
}[] = [
  {
    description: 'a user entry with string content → a human',
    given: { type: 'user', message: { content: 'hello' } },
    expect: true,
  },
  {
    description: 'a user entry with a text block → a human',
    given: {
      type: 'user',
      message: { content: [{ type: 'text', text: 'hello' }] },
    },
    expect: true,
  },
  {
    description: 'an assistant entry → never a human',
    given: { type: 'assistant', message: { content: 'hi' } },
    expect: false,
  },
  {
    description:
      'a meta user entry (a hook replay) → never a human, else a nudge silences itself',
    given: { type: 'user', isMeta: true, message: { content: 'nudge' } },
    expect: false,
  },
  {
    description: 'a sidechain user entry → never a human',
    given: { type: 'user', isSidechain: true, message: { content: 'task' } },
    expect: false,
  },
  {
    description: 'the compaction summary → never a human',
    given: {
      type: 'user',
      isCompactSummary: true,
      message: { content: 'summary' },
    },
    expect: false,
  },
  {
    description: 'a tool result → the harness, never a human',
    given: {
      type: 'user',
      message: { content: [{ type: 'tool_result', content: 'ok' }] },
    },
    expect: false,
  },
  {
    description:
      'a route reminder poke said into the seat → never a human, its 🗿 marks provenance',
    given: {
      type: 'user',
      message: { content: '🗿 you can do it! drive on, fulcrum, and converge' },
    },
    expect: false,
  },
  {
    description:
      'an instinct nudge said into the seat, as a text block → never a human',
    given: {
      type: 'user',
      message: {
        content: [
          {
            type: 'text',
            text: '🫧 instinct question-assumptions: what here was assumed?',
          },
        ],
      },
    },
    expect: false,
  },
  {
    description: 'a human prompt that holds a glyph mid-text → still a human',
    given: {
      type: 'user',
      message: { content: 'why did the 🫧 nudge fire?' },
    },
    expect: true,
  },
  {
    description: 'a background task notice → the harness, never a human',
    given: {
      type: 'user',
      message: {
        content:
          '<task-notification>\n<task-id>b49cfozzs</task-id>\n<status>completed</status>',
      },
    },
    expect: false,
  },
  {
    description: "a local command's echoed output → the harness, never a human",
    given: {
      type: 'user',
      message: {
        content: '<local-command-stdout>compacted</local-command-stdout>',
      },
    },
    expect: false,
  },
  {
    description: 'an interrupt marker → the harness, never a human',
    given: {
      type: 'user',
      message: {
        content: [{ type: 'text', text: '[Request interrupted by user]' }],
      },
    },
    expect: false,
  },
  {
    description: 'a user entry with no content → never a human',
    given: { type: 'user' },
    expect: false,
  },
];

describe('isHumanTurn', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(isHumanTurn(thisCase.given)).toEqual(thisCase.expect);
    }),
  );
});
