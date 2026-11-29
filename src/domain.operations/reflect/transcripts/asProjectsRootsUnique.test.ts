import { asProjectsRootsUnique } from './asProjectsRootsUnique';

const TEST_CASES = [
  {
    description: 'distinct roots all stay',
    given: {
      owned: [
        { actor: 'a', root: '/r1' },
        { actor: 'b', root: '/r2' },
      ],
    },
    expect: {
      output: [
        { actor: 'a', root: '/r1' },
        { actor: 'b', root: '/r2' },
      ],
    },
  },
  {
    description: 'a root found twice keeps the first actor name',
    given: {
      owned: [
        { actor: 'ambient', root: '/r1' },
        { actor: 'human', root: '/r1' },
        { actor: 'human', root: '/r2' },
      ],
    },
    expect: {
      output: [
        { actor: 'ambient', root: '/r1' },
        { actor: 'human', root: '/r2' },
      ],
    },
  },
  {
    description: 'no roots yield no roots',
    given: { owned: [] },
    expect: { output: [] },
  },
];

describe('asProjectsRootsUnique', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(asProjectsRootsUnique(thisCase.given)).toEqual(
        thisCase.expect.output,
      );
    }),
  );
});
