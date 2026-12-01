import { asInstinctDaemonPaths } from './asInstinctDaemonPaths';

describe('asInstinctDaemonPaths', () => {
  const paths = asInstinctDaemonPaths({ home: '/home/x' });
  const dir = '/home/x/.rhachet/storage/repo=bhrain/role=subconscious/daemon';

  test('every path sits under the one daemon dir of the home given', () => {
    expect(paths.dir).toEqual(dir);
    expect(paths.log).toEqual(`${dir}/daemon.log`);
    expect(paths.spawns).toEqual(`${dir}/spawns.json`);
    expect(paths.locks).toEqual(`${dir}/locks`);
  });

  test('each keyed path names its key in the file name', () => {
    expect(paths.sessionOf({ sessionKey: 's1' })).toEqual(
      `${dir}/sessions/s1.json`,
    );
    expect(
      paths.cursorOf({ sessionKey: 's1', role: 'skeptic', slug: 'q' }),
    ).toEqual(`${dir}/cursors/s1/skeptic.q.json`);
    expect(paths.outboxDirOf({ sessionKey: 's1' })).toEqual(`${dir}/outbox/s1`);
    expect(paths.ownerOf({ version: '0.47.0' })).toEqual(
      `${dir}/owners/v0.47.0.json`,
    );
    expect(paths.launchOf({ version: '0.47.0' })).toEqual(
      `${dir}/launches/v0.47.0.json`,
    );
    expect(paths.breakerOf({ envKey: 'default' })).toEqual(
      `${dir}/breakers/default.json`,
    );
  });
});
