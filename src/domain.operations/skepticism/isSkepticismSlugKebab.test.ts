import { isSkepticismSlugKebab } from './isSkepticismSlugKebab';

const TEST_CASES = [
  {
    description: 'lowercase words, one hyphen apart',
    given: 'stage-is-prep',
    expect: true,
  },
  { description: 'one word with digits', given: 'v2', expect: true },
  { description: 'a capital letter', given: 'Stage-is-prep', expect: false },
  { description: 'a space', given: 'stage is prep', expect: false },
  { description: 'a double hyphen', given: 'stage--prep', expect: false },
  { description: 'a lead hyphen', given: '-stage', expect: false },
  { description: 'empty', given: '', expect: false },
];

describe('isSkepticismSlugKebab', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(isSkepticismSlugKebab({ slug: thisCase.given })).toEqual(
        thisCase.expect,
      );
    }),
  );
});
