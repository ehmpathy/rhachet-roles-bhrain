import { isSkepticismRecordOfSlug } from './isSkepticismRecordOfSlug';
import type { SkepticismRecord } from './SkepticismRecord';

const record = { slug: 'claim-one' } as unknown as SkepticismRecord;

const TEST_CASES = [
  {
    description: 'no slug keeps each record',
    given: { record, slug: null },
    expect: { output: true },
  },
  {
    description: 'a slug keeps its own record',
    given: { record, slug: 'claim-one' },
    expect: { output: true },
  },
  {
    description: 'a slug drops another record',
    given: { record, slug: 'claim-two' },
    expect: { output: false },
  },
];

describe('isSkepticismRecordOfSlug', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(isSkepticismRecordOfSlug(thisCase.given)).toEqual(
        thisCase.expect.output,
      );
    }),
  );
});
