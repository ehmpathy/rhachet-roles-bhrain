import { asFulcrumName } from './asFulcrumName';

describe('asFulcrumName', () => {
  const TEST_CASES = [
    {
      description: 'an entry of the inventory goes by its case',
      given: '.fulcrums/inventory.of=fulcrums.case=F01-tide.md',
      expect: 'F01-tide',
    },
    {
      description: 'a file named by no case goes by its filename',
      given: '.fulcrums/F02-swell.md',
      expect: 'F02-swell',
    },
  ];

  TEST_CASES.forEach((thisCase) =>
    test(thisCase.description, () => {
      expect(asFulcrumName({ path: thisCase.given })).toEqual(thisCase.expect);
    }),
  );
});
