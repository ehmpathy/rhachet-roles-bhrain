import { asInstinctDaemonRecordFiles } from './asInstinctDaemonRecordFiles';

const TEST_CASES = [
  {
    description: 'no entries hold no records',
    given: { names: [] },
    expect: [],
  },
  {
    description: 'only json files are records, in name order',
    given: { names: ['b.json', 'a.json.tmp', 'a.json', 'README'] },
    expect: ['a.json', 'b.json'],
  },
];

describe('asInstinctDaemonRecordFiles', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(asInstinctDaemonRecordFiles(thisCase.given)).toEqual(
        thisCase.expect,
      );
    }),
  );
});
