import { getError } from 'test-fns';

import { asGoalSlug } from './asGoalSlug';

describe('asGoalSlug', () => {
  test('a plain slug is returned', () => {
    expect(asGoalSlug({ value: 'fix-bug' })).toEqual('fix-bug');
  });

  test('a dotted slug is returned', () => {
    expect(asGoalSlug({ value: 'v1.fix' })).toEqual('v1.fix');
  });

  test('a slug with a slash halts', () => {
    const error = getError(() => asGoalSlug({ value: '../escape' }));
    expect(error.message).toContain('unrecognized slug');
  });

  test('an empty slug halts', () => {
    const error = getError(() => asGoalSlug({ value: ' ' }));
    expect(error.message).toContain('unrecognized slug');
  });
});
