import { getError } from 'test-fns';

import { asGoalStatusChoice } from './asGoalStatusChoice';

describe('asGoalStatusChoice', () => {
  test('a status in the set is returned', () => {
    expect(asGoalStatusChoice({ value: 'fulfilled' })).toEqual('fulfilled');
  });

  test('a word outside the set halts and names the set', () => {
    const error = getError(() => asGoalStatusChoice({ value: 'done' }));
    expect(error.message).toContain('unrecognized status: done');
    expect(error.message).toContain('fulfilled');
  });
});
