import { asInstinctDaemonFaultDetail } from './asInstinctDaemonFaultDetail';

const TEST_CASES: Array<{
  description: string;
  given: { error: unknown };
  expected: string;
}> = [
  {
    description: 'an error reads as its message',
    given: { error: new Error('no linked role "skeptic" declares instincts') },
    expected: 'no linked role "skeptic" declares instincts',
  },
  {
    description:
      'a language defect leads with its class, so a bug never reads as a fault',
    given: { error: new TypeError('cursor.offset is not a number') },
    expected: 'defect TypeError: cursor.offset is not a number',
  },
  {
    description: 'a thrown string reads as itself',
    given: { error: 'spawn rhx ENOENT' },
    expected: 'spawn rhx ENOENT',
  },
  {
    description: 'a thrown number reads as its text',
    given: { error: 2 },
    expected: '2',
  },
];

describe('asInstinctDaemonFaultDetail', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(asInstinctDaemonFaultDetail(thisCase.given)).toEqual(
        thisCase.expected,
      );
    }),
  );
});
