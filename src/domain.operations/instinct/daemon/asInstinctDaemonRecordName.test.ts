import { asInstinctDaemonRecordName } from './asInstinctDaemonRecordName';

const TEST_CASES: Array<{
  description: string;
  file: string;
  expected: string;
}> = [
  {
    description: 'a bare file name drops its .json',
    file: 'default.json',
    expected: 'default',
  },
  {
    description: 'a full path keeps only the name',
    file: '/h/daemon/owners/v1.2.3.json',
    expected: 'v1.2.3',
  },
];

describe('asInstinctDaemonRecordName', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(asInstinctDaemonRecordName({ file: thisCase.file })).toEqual(
        thisCase.expected,
      );
    }),
  );
});
