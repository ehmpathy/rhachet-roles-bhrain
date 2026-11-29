import { asInstinctDaemonOutboxPath } from './asInstinctDaemonOutboxPath';

describe('asInstinctDaemonOutboxPath', () => {
  const input = {
    home: '/home/x',
    sessionKey: 's1',
    role: 'skeptic',
    slug: 'q',
    range: { from: 10, to: 250 },
  };

  test('the file is keyed by role, slug, and byte range, in the session outbox', () => {
    expect(asInstinctDaemonOutboxPath(input)).toEqual(
      '/home/x/.rhachet/storage/repo=bhrain/role=subconscious/daemon/outbox/s1/skeptic.q.10-250.json',
    );
  });

  test('a re-judged range names the same file, so a re-ask upserts it', () => {
    expect(asInstinctDaemonOutboxPath({ ...input })).toEqual(
      asInstinctDaemonOutboxPath(input),
    );
    expect(
      asInstinctDaemonOutboxPath({ ...input, range: { from: 10, to: 251 } }),
    ).not.toEqual(asInstinctDaemonOutboxPath(input));
  });
});
