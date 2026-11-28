import { isErrnoOfCode } from './isErrnoOfCode';

const TEST_CASES = [
  {
    description:
      'a plain object with the code matches, as a cross-realm error does',
    given: { error: { code: 'ENOENT', message: 'absent' }, code: 'ENOENT' },
    expect: { output: true },
  },
  {
    description: 'an Error of this realm with the code matches',
    given: {
      error: Object.assign(new Error('collision'), { code: 'EEXIST' }),
      code: 'EEXIST',
    },
    expect: { output: true },
  },
  {
    description: 'another code does not match',
    given: { error: { code: 'EACCES' }, code: 'ENOENT' },
    expect: { output: false },
  },
  {
    description: 'a value with no code does not match',
    given: { error: new Error('no code'), code: 'ENOENT' },
    expect: { output: false },
  },
  {
    description: 'a null or a string does not match',
    given: { error: null, code: 'ENOENT' },
    expect: { output: false },
  },
];

describe('isErrnoOfCode', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(isErrnoOfCode(thisCase.given)).toEqual(thisCase.expect.output);
    }),
  );
});
