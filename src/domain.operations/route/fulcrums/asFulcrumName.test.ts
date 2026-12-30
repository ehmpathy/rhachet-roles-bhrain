import { asFulcrumName, FULCRUM_PATH_OWED } from './asFulcrumName';

describe('asFulcrumName', () => {
  const TEST_CASES = [
    {
      description: 'an entry of the inventory goes by its case',
      given: '.fulcrums/inventory.of=fulcrums.case=F001-tide.md',
      expect: 'F001-tide',
    },
    {
      description:
        'an entry on record with an older ordinal of two digits still reads',
      given: '.fulcrums/inventory.of=fulcrums.case=F12-reef.md',
      expect: 'F12-reef',
    },
    {
      description: 'a file named by no case goes by its filename',
      given: '.fulcrums/F002-swell.md',
      expect: 'F002-swell',
    },
  ];

  TEST_CASES.forEach((thisCase) =>
    test(thisCase.description, () => {
      expect(asFulcrumName({ path: thisCase.given })).toEqual(thisCase.expect);
    }),
  );
});

describe('FULCRUM_PATH_OWED', () => {
  // the path a refusal prints, filled in the way a driver would fill it
  const asPathOwed = (input: { ordinal: number; slug: string }): string =>
    FULCRUM_PATH_OWED.replace(
      'F00N',
      `F${String(input.ordinal).padStart('00N'.length, '0')}`,
    ).replace('<slug>', input.slug);

  test('the path a refusal prints has an ordinal of three digits', () => {
    expect(FULCRUM_PATH_OWED).toEqual(
      '.fulcrums/inventory.of=fulcrums.case=F00N-<slug>.md',
    );
    expect(asPathOwed({ ordinal: 2, slug: 'swell' })).toEqual(
      '.fulcrums/inventory.of=fulcrums.case=F002-swell.md',
    );
  });

  test('fulcrums 2 and 19 list in order by a plain sort', () => {
    const second = asPathOwed({ ordinal: 2, slug: 'swell' });
    const nineteenth = asPathOwed({ ordinal: 19, slug: 'reef' });
    expect([nineteenth, second].sort()).toEqual([second, nineteenth]);
  });
});
