import { asCascadeStatus } from './asCascadeStatus';

describe('asCascadeStatus', () => {
  test.each([
    { task: null, expected: 'waits' },
    { task: 'ehmpathy/svc-audit#12', expected: 'sent' },
    { task: 'dropped. repaired in audit.ts:9', expected: 'dropped' },
    { task: 'Dropped', expected: 'dropped' },
    { task: 'ehmpathy/svc-dropped#12', expected: 'sent' },
  ])('task: $task → $expected', ({ task, expected }) => {
    expect(asCascadeStatus({ task })).toEqual(expected);
  });
});
