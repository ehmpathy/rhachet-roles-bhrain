import { asRecordSlim } from './asRecordSlim';

describe('asRecordSlim', () => {
  test('a tool result string is cut to 2000 chars', () => {
    const slim = asRecordSlim({
      record: {
        type: 'user',
        message: {
          content: [
            {
              type: 'tool_result',
              tool_use_id: 't1',
              content: 'r'.repeat(5000),
            },
          ],
        },
      },
    });
    expect(slim.message.content[0].content).toHaveLength(2000);
  });

  test('a tool result of blocks keeps only the text, joined', () => {
    const slim = asRecordSlim({
      record: {
        type: 'user',
        message: {
          content: [
            {
              type: 'tool_result',
              tool_use_id: 't1',
              content: [
                { type: 'text', text: 'one' },
                { type: 'image', source: 'x' },
                { type: 'text', text: 'two' },
              ],
            },
          ],
        },
      },
    });
    expect(slim.message.content[0].content).toEqual('one\ntwo');
  });

  test('a tool call input is cut to 600 chars of json', () => {
    const slim = asRecordSlim({
      record: {
        type: 'assistant',
        message: {
          content: [
            {
              type: 'tool_use',
              id: 'toolu_a',
              name: 'Bash',
              input: { command: 'x'.repeat(4000) },
            },
          ],
        },
      },
    });
    expect(slim.message.content[0].input).toHaveLength(600);
    expect(slim.message.content[0].name).toEqual('Bash');
  });

  test('a message whose content is a string passes through', () => {
    const slim = asRecordSlim({
      record: { type: 'user', message: { content: 'hello' } },
    });
    expect(slim.message.content).toEqual('hello');
  });

  test('a record with no message keeps its type flags', () => {
    const slim = asRecordSlim({
      record: { type: 'attachment', isMeta: true },
    });
    expect(slim.type).toEqual('attachment');
    expect(slim.isMeta).toEqual(true);
  });
});
