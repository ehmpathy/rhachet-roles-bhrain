import { asSlugList } from './asSlugList';

const TEST_CASES = [
  {
    description: 'an absent value reads as no list',
    given: { value: undefined },
    expect: { output: undefined },
  },
  {
    description: 'an empty value reads as no list',
    given: { value: '' },
    expect: { output: undefined },
  },
  {
    description: 'one slug reads as a list of one',
    given: { value: 'prior-goal' },
    expect: { output: ['prior-goal'] },
  },
  {
    description: 'many slugs split on the comma and trim',
    given: { value: 'first, second ,third' },
    expect: { output: ['first', 'second', 'third'] },
  },
  {
    description: 'a comma with no slug beside it is dropped',
    given: { value: 'first,,second,' },
    expect: { output: ['first', 'second'] },
  },
  {
    description: 'a value of commas alone reads as no list',
    given: { value: ' , ,' },
    expect: { output: undefined },
  },
];

describe('asSlugList', () => {
  TEST_CASES.forEach((thisCase) =>
    test(thisCase.description, () => {
      expect(asSlugList({ value: thisCase.given.value })).toEqual(
        thisCase.expect.output,
      );
    }),
  );
});
