import { asInstinctEntryText } from './asInstinctEntryText';

const TEST_CASES = [
  {
    description: 'a bare string message is its text, trimmed',
    given: { message: { content: '  why did the deploy fail?  ' } },
    expect: 'why did the deploy fail?',
  },
  {
    description:
      'only text blocks are read: tool calls, tool results, and reason blocks are dropped',
    given: {
      message: {
        content: [
          { type: 'thinking', thinking: 'a reason block' },
          { type: 'text', text: 'the token expired.' },
          { type: 'tool_use', name: 'Bash', input: { command: 'ls' } },
          { type: 'tool_result', content: 'quota exceeded' },
          { type: 'text', text: 'read: deploy.log:212' },
        ],
      },
    },
    expect: 'the token expired.\n\nread: deploy.log:212',
  },
  {
    description: 'an empty text block adds no blank paragraph',
    given: {
      message: {
        content: [
          { type: 'text', text: '   ' },
          { type: 'text', text: 'done.' },
        ],
      },
    },
    expect: 'done.',
  },
  {
    description: 'a message with no content reads as empty',
    given: { message: {} },
    expect: '',
  },
] as const;

describe('asInstinctEntryText', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(asInstinctEntryText(thisCase.given)).toEqual(thisCase.expect);
    }),
  );
});
