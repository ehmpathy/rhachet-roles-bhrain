import {
  asSkepticismRecordsSettled,
  type SkepticismRecordOutcome,
} from './asSkepticismRecordsSettled';
import type { SkepticismRecord } from './SkepticismRecord';

const record = (slug: string) => ({ slug }) as unknown as SkepticismRecord;

const TEST_CASES: Array<{
  description: string;
  given: { outcomes: SkepticismRecordOutcome[] };
  expect: { output: ReturnType<typeof asSkepticismRecordsSettled> };
}> = [
  {
    description: 'no outcomes settle to no records and no faults',
    given: { outcomes: [] },
    expect: { output: { records: [], faults: [] } },
  },
  {
    description: 'records and faults split, each in order',
    given: {
      outcomes: [
        { kind: 'record', record: record('a') },
        { kind: 'fault', slug: 'b', fault: 'bad yaml' },
        { kind: 'record', record: record('c') },
        { kind: 'fault', slug: 'd', fault: 'no claim' },
      ],
    },
    expect: {
      output: {
        records: [record('a'), record('c')],
        faults: [
          { slug: 'b', fault: 'bad yaml' },
          { slug: 'd', fault: 'no claim' },
        ],
      },
    },
  },
];

describe('asSkepticismRecordsSettled', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(asSkepticismRecordsSettled(thisCase.given)).toEqual(
        thisCase.expect.output,
      );
    }),
  );
});
