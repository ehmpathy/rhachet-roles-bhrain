import { isTranscriptLineSkippable } from './isTranscriptLineSkippable';

const asLine = (record: Record<string, unknown>): string =>
  JSON.stringify(record);

const TEST_CASES: { description: string; given: string; expect: boolean }[] = [
  {
    description: 'a human prompt → read',
    given: asLine({ type: 'user', message: { content: 'push the fix' } }),
    expect: false,
  },
  {
    description: 'an assistant reply → read',
    given: asLine({
      type: 'assistant',
      message: { content: [{ type: 'text', text: 'done' }] },
    }),
    expect: false,
  },
  {
    description: 'a successful tool result → skip',
    given: asLine({
      type: 'user',
      message: {
        content: [
          { type: 'tool_result', tool_use_id: 't1', content: 'ok'.repeat(9) },
        ],
      },
    }),
    expect: true,
  },
  {
    description: 'an error tool result → read',
    given: asLine({
      type: 'user',
      message: {
        content: [
          {
            type: 'tool_result',
            tool_use_id: 't1',
            content: 'hook error',
            is_error: true,
          },
        ],
      },
    }),
    expect: false,
  },
  {
    description: 'one success and one error result in one record → read',
    given: asLine({
      type: 'user',
      message: {
        content: [
          { type: 'tool_result', tool_use_id: 't1', content: 'ok' },
          {
            type: 'tool_result',
            tool_use_id: 't2',
            content: 'refused',
            is_error: true,
          },
        ],
      },
    }),
    expect: false,
  },
  {
    description:
      'a success result that quotes an error flag in its text → skip',
    given: asLine({
      type: 'user',
      message: {
        content: [
          {
            type: 'tool_result',
            tool_use_id: 't1',
            content: '{"type":"tool_result","is_error":true}',
          },
        ],
      },
    }),
    expect: true,
  },
  {
    description: 'a human prompt that quotes a tool_result shape → read',
    given: asLine({
      type: 'user',
      message: { content: 'why does {"type":"tool_result"} appear here?' },
    }),
    expect: false,
  },
  {
    description: 'an attachment record → skip',
    given: asLine({
      type: 'attachment',
      attachment: { type: 'total_tokens_reminder', text: '…' },
    }),
    expect: true,
  },
  {
    description: 'a queue operation → skip',
    given: asLine({ type: 'queue-operation', operation: 'dequeue' }),
    expect: true,
  },
  {
    description: 'a record written with spaces after the colon → still read',
    given: '{"type": "user", "message": {"content": "hi"}}',
    expect: false,
  },
];

describe('isTranscriptLineSkippable', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(
        isTranscriptLineSkippable({
          line: thisCase.given,
          isToolTextRead: false,
        }),
      ).toEqual(thisCase.expect);
    }),
  );

  test('a successful tool result is read when a pattern reads tool text', () => {
    const line = asLine({
      type: 'user',
      message: {
        content: [{ type: 'tool_result', tool_use_id: 't1', content: 'ok' }],
      },
    });
    expect(isTranscriptLineSkippable({ line, isToolTextRead: true })).toBe(
      false,
    );
  });

  test('an attachment is skipped even when a pattern reads tool text', () => {
    const line = asLine({ type: 'attachment', attachment: { type: 'x' } });
    expect(isTranscriptLineSkippable({ line, isToolTextRead: true })).toBe(
      true,
    );
  });
});
