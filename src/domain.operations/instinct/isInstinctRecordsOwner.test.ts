import { isInstinctRecordsOwner } from './isInstinctRecordsOwner';

const INSTINCTS = [
  { slug: 'question-solutions', toggle: 'disabled' as const },
  { slug: 'question-assumptions', toggle: 'enabled' as const },
  { slug: 'question-fundamentals', toggle: 'enabled' as const },
];

describe('isInstinctRecordsOwner', () => {
  test('the first enabled instinct, in declared order, owns the check', () => {
    expect(
      isInstinctRecordsOwner({
        instincts: INSTINCTS,
        slug: 'question-assumptions',
      }),
    ).toBe(true);
  });
  test('a later enabled instinct does not', () => {
    expect(
      isInstinctRecordsOwner({
        instincts: INSTINCTS,
        slug: 'question-fundamentals',
      }),
    ).toBe(false);
  });
  test('a disabled instinct ahead of it does not', () => {
    expect(
      isInstinctRecordsOwner({
        instincts: INSTINCTS,
        slug: 'question-solutions',
      }),
    ).toBe(false);
  });
  test('no enabled instinct means no owner', () => {
    expect(
      isInstinctRecordsOwner({
        instincts: [{ slug: 'a', toggle: 'disabled' }],
        slug: 'a',
      }),
    ).toBe(false);
  });
});
