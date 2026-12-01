import { isInstinctLineMarked } from './isInstinctLineMarked';

const TEST_CASES = [
  {
    description: 'a read mark',
    line: 'the stage is prep (read: serverless.yml:4)',
    expected: true,
  },
  {
    description: 'a follows mark',
    line: 'follows: both sides share the key, so one lock serves',
    expected: true,
  },
  {
    description: 'a rivals mark',
    line: 'rivals: a cron or a hook; the hook needs no daemon',
    expected: true,
  },
  {
    description: 'an open mark',
    line: 'open: whether the provider caps output',
    expected: true,
  },
  {
    description: 'a guess mark',
    line: 'guess: the cache is warm',
    expected: true,
  },
  {
    description: 'a record cite the check reads',
    line: 'the stage is prep (record: stage-is-prep)',
    expected: true,
  },
  {
    description: 'a record cite in another case, which the check skips',
    line: 'the stage is prep (Record: stage-is-prep)',
    expected: false,
  },
  {
    description: 'a record cite of two slugs, which the check skips',
    line: 'the stage is prep (record: a, b)',
    expected: false,
  },
  {
    description: 'a record cite inside an inline code span',
    line: 'cite it as `(record: stage-is-prep)`',
    expected: false,
  },
  {
    description: 'a read mark inside an inline code span',
    line: 'write `read: <file>` beside the claim',
    expected: false,
  },
  { description: 'a bare claim', line: 'the stage is prep', expected: false },
];

describe('isInstinctLineMarked', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(isInstinctLineMarked({ line: thisCase.line })).toEqual(
        thisCase.expected,
      );
    }),
  );
});
