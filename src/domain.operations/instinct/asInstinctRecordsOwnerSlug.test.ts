import { asInstinctRecordsOwnerSlug } from './asInstinctRecordsOwnerSlug';

const TEST_CASES = [
  {
    description: 'the first enabled instinct in declared order owns the check',
    given: {
      instincts: [
        { slug: 'a', toggle: 'disabled' as const },
        { slug: 'b', toggle: 'enabled' as const },
        { slug: 'c', toggle: 'enabled' as const },
      ],
    },
    expect: 'b',
  },
  {
    description: 'none enabled: no owner',
    given: { instincts: [{ slug: 'a', toggle: 'disabled' as const }] },
    expect: null,
  },
  {
    description: 'no instincts: no owner',
    given: { instincts: [] },
    expect: null,
  },
];

describe('asInstinctRecordsOwnerSlug', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(asInstinctRecordsOwnerSlug(thisCase.given)).toEqual(
        thisCase.expect,
      );
    }),
  );
});
