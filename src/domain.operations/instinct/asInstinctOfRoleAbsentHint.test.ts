import { asInstinctOfRoleAbsentHint } from './asInstinctOfRoleAbsentHint';

const TEST_CASES = [
  {
    description: 'one linked role is named, with a paste',
    given: { roles: ['skeptic'] },
    expect: {
      output: 'pass one of: skeptic; e.g. rhx instinct.of --role skeptic get',
    },
  },
  {
    description: 'several roles are each named, the paste uses the first',
    given: { roles: ['nurse', 'skeptic'] },
    expect: {
      output:
        'pass one of: nurse, skeptic; e.g. rhx instinct.of --role nurse get',
    },
  },
  {
    description: 'no linked role names the step that links one',
    given: { roles: [] },
    expect: {
      output:
        'no linked role here declares instincts; enroll one that does, then pass it: rhx instinct.of --role <role> get',
    },
  },
];

describe('asInstinctOfRoleAbsentHint', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(asInstinctOfRoleAbsentHint(thisCase.given)).toEqual(
        thisCase.expect.output,
      );
    }),
  );
});
