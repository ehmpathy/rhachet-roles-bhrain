import { asInstinctDaemonLineOrNull } from './asInstinctDaemonLineOrNull';

describe('asInstinctDaemonLineOrNull', () => {
  test('a parsed line spans its bytes plus the newline it ended on', () => {
    const part = JSON.stringify({
      type: 'user',
      timestamp: '2026-11-28T00:00:00.000Z',
      message: { content: 'hi' },
    });
    const line = asInstinctDaemonLineOrNull({ part, from: 100 });
    expect(line?.from).toEqual(100);
    expect(line?.to).toEqual(100 + Buffer.byteLength(part, 'utf-8') + 1);
    expect(line?.at).toEqual('2026-11-28T00:00:00.000Z');
    expect(line?.entry.type).toEqual('user');
  });

  test('a multibyte line counts bytes, not chars', () => {
    const part = JSON.stringify({
      type: 'assistant',
      message: { content: '🫧' },
    });
    const line = asInstinctDaemonLineOrNull({ part, from: 0 });
    expect(line?.to).toEqual(Buffer.byteLength(part, 'utf-8') + 1);
    expect(line?.to).toBeGreaterThan(part.length + 1);
  });

  test('a line with no string timestamp holds at as null', () => {
    const part = JSON.stringify({ type: 'user', timestamp: 7 });
    expect(asInstinctDaemonLineOrNull({ part, from: 0 })?.at).toBeNull();
  });

  test('a torn line is null', () => {
    expect(
      asInstinctDaemonLineOrNull({ part: '{"type":"us', from: 0 }),
    ).toBeNull();
  });

  test('a tool result block is reduced to its type', () => {
    const part = JSON.stringify({
      type: 'user',
      message: { content: [{ type: 'tool_result', content: 'x'.repeat(50) }] },
    });
    const line = asInstinctDaemonLineOrNull({ part, from: 0 });
    expect(line?.entry.message).toEqual({ content: [{ type: 'tool_result' }] });
  });
});
