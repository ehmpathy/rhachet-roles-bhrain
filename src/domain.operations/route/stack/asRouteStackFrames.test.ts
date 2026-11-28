import { getError } from 'test-fns';

import { asRouteStackFrames } from './asRouteStackFrames';

const TEST_CASES = [
  {
    description: 'an empty body is an empty stack',
    given: { body: '' },
    expect: { frames: [] },
  },
  {
    description: 'one frame per line, oldest first; `-` is no saved route',
    given: {
      body: '.behavior/a\t.behavior/b\t2026-11-28\tschema subgoal\n-\t.behavior/c\t2026-11-28\t\n',
    },
    expect: {
      frames: [
        {
          saved: '.behavior/a',
          pushed: '.behavior/b',
          at: '2026-11-28',
          why: 'schema subgoal',
        },
        { saved: null, pushed: '.behavior/c', at: '2026-11-28', why: '' },
      ],
    },
  },
  {
    description: 'a blank line is skipped',
    given: { body: '\n.behavior/a\t.behavior/b\t2026-11-28\twhy\n\n' },
    expect: {
      frames: [
        {
          saved: '.behavior/a',
          pushed: '.behavior/b',
          at: '2026-11-28',
          why: 'why',
        },
      ],
    },
  },
];

describe('asRouteStackFrames', () => {
  TEST_CASES.forEach((thisCase) =>
    test(thisCase.description, () => {
      expect(asRouteStackFrames({ body: thisCase.given.body })).toEqual(
        thisCase.expect.frames,
      );
    }),
  );

  test('a line with no pushed route is refused, never guessed', async () => {
    const error = await getError(async () =>
      asRouteStackFrames({ body: '.behavior/a\n' }),
    );
    expect(error.message).toContain('lacks a saved or pushed route');
  });
});
