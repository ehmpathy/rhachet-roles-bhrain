import { asRouteStackStdout } from './asRouteStackStdout';

const FEAT_X = '.behavior/v2026_11_20.feat-x';
const SUB_Y = '.behavior/v2026_11_28.sub-y';

describe('asRouteStackStdout', () => {
  test('push renders saved, bound, and depth under the owl vibe line', () => {
    const stdout = asRouteStackStdout({
      verb: 'push',
      changed: true,
      saved: FEAT_X,
      bound: SUB_Y,
      depth: 1,
    });
    expect(stdout).toEqual(
      [
        '🦉 a step aside, then back',
        '',
        '🗿 route.stack push',
        `   ├─ saved = ${FEAT_X}`,
        `   ├─ bound = ${SUB_Y}`,
        '   └─ depth = 1',
      ].join('\n'),
    );
  });

  test('a push of the bound route says no frame was pushed', () => {
    const stdout = asRouteStackStdout({
      verb: 'push',
      changed: false,
      saved: null,
      bound: FEAT_X,
      depth: 0,
    });
    expect(stdout).toContain('no frame pushed');
    expect(stdout).toMatchSnapshot();
  });

  test('a pop to an empty stack says its file was removed', () => {
    const stdout = asRouteStackStdout({
      verb: 'pop',
      stale: false,
      bound: FEAT_X,
      depth: 0,
    });
    expect(stdout).toEqual(
      [
        '🦉 back where we began',
        '',
        '🗿 route.stack pop',
        `   ├─ bound = ${FEAT_X}`,
        '   └─ depth = 0 (stack empty, file removed)',
      ].join('\n'),
    );
  });

  test('a pop of a stale frame says it dropped it', () => {
    const stdout = asRouteStackStdout({
      verb: 'pop',
      stale: true,
      bound: FEAT_X,
      depth: 1,
    });
    expect(stdout).toContain('dropped = a stale frame');
    expect(stdout).toMatchSnapshot();
  });

  test('get lists saved routes nearest first, with when and why', () => {
    const stdout = asRouteStackStdout({
      verb: 'get',
      bound: SUB_Y,
      isTopStale: false,
      frames: [
        { saved: null, pushed: FEAT_X, at: '2026-11-20', why: '' },
        {
          saved: FEAT_X,
          pushed: SUB_Y,
          at: '2026-11-28',
          why: 'schema subgoal',
        },
      ],
    });
    expect(
      stdout.indexOf(`${FEAT_X}   (pushed 2026-11-28 — schema subgoal)`),
    ).toBeLessThan(stdout.indexOf('none   (pushed 2026-11-20)'));
    expect(stdout).toMatchSnapshot();
  });

  test('get marks a stale top frame', () => {
    const stdout = asRouteStackStdout({
      verb: 'get',
      bound: FEAT_X,
      isTopStale: true,
      frames: [{ saved: FEAT_X, pushed: SUB_Y, at: '2026-11-28', why: 'x' }],
    });
    expect(stdout).toContain(`└─ ${FEAT_X}   ⚠️ stale — the next pop drops it`);
  });

  test('get of an empty stack says so', () => {
    const stdout = asRouteStackStdout({
      verb: 'get',
      bound: FEAT_X,
      isTopStale: false,
      frames: [],
    });
    expect(stdout).toContain('└─ saved = none (stack empty)');
  });
});
