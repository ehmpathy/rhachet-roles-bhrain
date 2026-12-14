import { asSlugOfGoalFile } from './asSlugOfGoalFile';

describe('asSlugOfGoalFile', () => {
  test('a goal file names its whole slug', () => {
    expect(
      asSlugOfGoalFile({ file: '0000001.v1.fix.goal.yaml', kind: 'goal' }),
    ).toEqual('v1.fix');
  });

  test('a flag file names its whole slug', () => {
    expect(
      asSlugOfGoalFile({
        file: '0000001.v1.fix.status=fulfilled.flag',
        kind: 'flag',
      }),
    ).toEqual('v1.fix');
  });

  test('a file of another kind names no slug', () => {
    expect(
      asSlugOfGoalFile({ file: 'asks.inventory.jsonl', kind: 'goal' }),
    ).toBeNull();
  });
});
