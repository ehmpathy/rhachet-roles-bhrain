import { isFileUnreadableFault } from './isFileUnreadableFault';

/**
 * .what = an error with the errno code given, the shape node's fs throws
 */
const asErrno = (code: string): Error =>
  Object.assign(new Error(`${code}: on a file`), { code });

const TEST_CASES = [
  {
    description: 'an absent file stays on its row',
    given: asErrno('ENOENT'),
    expect: true,
  },
  {
    description: 'a denied file stays on its row',
    given: asErrno('EACCES'),
    expect: true,
  },
  {
    description: 'a dir in place of a file stays on its row',
    given: asErrno('EISDIR'),
    expect: true,
  },
  {
    description: 'too many open files is a defect, thrown',
    given: asErrno('EMFILE'),
    expect: false,
  },
  {
    description: 'an error with no code is a defect, thrown',
    given: new Error('boom'),
    expect: false,
  },
  {
    description: 'a thrown non-error is a defect, thrown',
    given: 'ENOENT',
    expect: false,
  },
];

describe('isFileUnreadableFault', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(isFileUnreadableFault({ error: thisCase.given })).toEqual(
        thisCase.expect,
      );
    }),
  );
});
