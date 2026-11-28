import { spawnSync } from 'child_process';
import { mkdirSync, symlinkSync, writeFileSync } from 'fs';
import * as path from 'path';
import { given, then, when } from 'test-fns';

import {
  asEnv,
  BRANCH_FLAT,
  genRepo,
  HOOKS_DIR,
} from './.test/route.hooks.fast.fixture';

/**
 * .what = proves route.bind.read.sh reads the bound route in the order of the typescript bind:
 *         the keyed pin, the seat pin, then the branch flag
 * .why = the stock mutate guard and every front source this one read, so a pinned clone's passed
 *        stones stay guarded and the front and stock judge the same route
 */

const READ = path.join(HOOKS_DIR, 'route.bind.read.sh');

// the read's own words, on one line: code | via | route | multi | fault
const readBind = (input: {
  dir: string;
  cwd?: string;
  env?: Record<string, string>;
}): string => {
  const out = spawnSync(
    'bash',
    [
      '-c',
      'source "$1"; route_bind_read; code=$?; echo "$code|$BIND_VIA|$BIND_ROUTE|$BIND_MULTI|$BIND_FAULT"',
      'x',
      READ,
    ],
    {
      cwd: input.cwd ?? input.dir,
      encoding: 'utf-8',
      env: asEnv(input.dir, input.env),
    },
  );
  return (out.stdout ?? '').trim();
};

const FLAG_ROUTE = '.behavior/v1.feat-x';
const PIN_ROUTE = '.route/incident.x';
const flagFile = (route: string) => `${route}/.route/.bind.${BRANCH_FLAT}.flag`;

const genBound = (extra: Record<string, string> = {}) =>
  genRepo({
    bound: 'none',
    files: {
      [flagFile(FLAG_ROUTE)]: '',
      [`${PIN_ROUTE}/1.a.stone`]: 'a\n',
      [`${PIN_ROUTE}/.route/passage.jsonl`]: '',
      ...extra,
    },
  });

describe('route.bind.read', () => {
  jest.setTimeout(120_000);

  given('[case1] a repo with a branch flag and a pin for seat beta', () => {
    const dir = genBound({ '.route/.seats/beta.route': `${PIN_ROUTE}\n` });

    when('[t0] the shell has no seat', () => {
      then('it reads the branch flag', () => {
        expect(readBind({ dir })).toEqual(`0|flag|${FLAG_ROUTE}|0|`);
      });
    });

    when('[t1] the seat is beta', () => {
      then('it reads the pin, which outranks the branch flag', () => {
        const envs: Array<Record<string, string>> = [
          { ROUTE_OWNER_SEAT: 'beta' },
          { ROUTEWORK_SEAT: 'beta' },
          { RHACHET_CLONE_SERIAL: 'beta-0042' },
        ];
        for (const env of envs)
          expect(readBind({ dir, env })).toEqual(`0|pin|${PIN_ROUTE}|0|`);
      });

      then(
        'it reads the pin from a subdir of the repo, as a root-relative route',
        () => {
          mkdirSync(path.join(dir, 'src'), { recursive: true });
          expect(
            readBind({
              dir,
              cwd: path.join(dir, 'src'),
              env: { ROUTE_OWNER_SEAT: 'beta' },
            }),
          ).toEqual(`0|pin|${PIN_ROUTE}|0|`);
        },
      );
    });

    when('[t2] ROUTE_OWNER_SEAT is set to empty', () => {
      then(
        'it wins over the other seat sources, and no seat reads the branch flag',
        () => {
          expect(
            readBind({
              dir,
              env: { ROUTE_OWNER_SEAT: '', ROUTEWORK_SEAT: 'beta' },
            }),
          ).toEqual(`0|flag|${FLAG_ROUTE}|0|`);
        },
      );
    });

    when('[t3] the seat is another clone, gamma, with no pin', () => {
      then('it reads the branch flag', () => {
        expect(readBind({ dir, env: { ROUTE_OWNER_SEAT: 'gamma' } })).toEqual(
          `0|flag|${FLAG_ROUTE}|0|`,
        );
      });
    });

    when('[t4] the seat is not a valid seat', () => {
      then('it is no seat, and reads the branch flag', () => {
        for (const seat of ['.hidden', 'a/b', 'a b'])
          expect(readBind({ dir, env: { ROUTE_OWNER_SEAT: seat } })).toEqual(
            `0|flag|${FLAG_ROUTE}|0|`,
          );
      });
    });
  });

  given('[case2] a driver key', () => {
    const dir = genBound({
      '.route/.seats/beta.route': `${PIN_ROUTE}\n`,
      '.route/.seats/beta.k1.route': `${FLAG_ROUTE}\n`,
    });

    when('[t0] the key has a pin', () => {
      then('the keyed pin wins over the seat pin', () => {
        expect(
          readBind({
            dir,
            env: { ROUTE_OWNER_SEAT: 'beta', ROUTE_BIND_KEY: 'k1' },
          }),
        ).toEqual(`0|pin|${FLAG_ROUTE}|0|`);
      });
    });

    when('[t1] the key has no pin', () => {
      then(
        'there is no bind at all: never the seat pin, never the branch flag',
        () => {
          expect(
            readBind({
              dir,
              env: { ROUTE_OWNER_SEAT: 'beta', ROUTE_BIND_KEY: 'k2' },
            }),
          ).toEqual('0|none||0|');
        },
      );
    });

    when('[t2] the key is empty', () => {
      then('it is no key: the seat pin is read', () => {
        expect(
          readBind({
            dir,
            env: { ROUTE_OWNER_SEAT: 'beta', ROUTE_BIND_KEY: '' },
          }),
        ).toEqual(`0|pin|${PIN_ROUTE}|0|`);
      });
    });

    when('[t3] the key is not a driver key', () => {
      then('the read is code 2, and no pin and no flag is read', () => {
        for (const key of ['../x', 'a.b', 'a/b', 'x'.repeat(65)])
          expect(
            readBind({
              dir,
              env: { ROUTE_OWNER_SEAT: 'beta', ROUTE_BIND_KEY: key },
            }),
          ).toEqual('2|none||0|key');
      });

      then('a key of 64 chars is valid', () => {
        expect(
          readBind({
            dir,
            env: { ROUTE_OWNER_SEAT: 'beta', ROUTE_BIND_KEY: 'x'.repeat(64) },
          }),
        ).toEqual('0|none||0|');
      });
    });

    when('[t4] a key and no seat', () => {
      then('there is no bind', () => {
        expect(readBind({ dir, env: { ROUTE_BIND_KEY: 'k1' } })).toEqual(
          '0|none||0|',
        );
      });
    });
  });

  given('[case3] a pin that is not live', () => {
    const env = { ROUTE_OWNER_SEAT: 'beta' };

    when('[t0] its route is closed', () => {
      then('it falls to the branch flag', () => {
        const dir = genBound({
          '.route/.seats/beta.route': `${PIN_ROUTE}\n`,
          [`${PIN_ROUTE}/.closed`]: '',
        });
        expect(readBind({ dir, env })).toEqual(`0|flag|${FLAG_ROUTE}|0|`);
      });
    });

    when('[t1] its route is owned by another seat', () => {
      then('it falls to the branch flag', () => {
        const dir = genBound({
          '.route/.seats/beta.route': `${PIN_ROUTE}\n`,
          [`${PIN_ROUTE}/.route/owner.serial`]: 'gamma\n',
        });
        expect(readBind({ dir, env })).toEqual(`0|flag|${FLAG_ROUTE}|0|`);
      });
    });

    when('[t2] its route is owned by this seat, or by no seat', () => {
      then('the pin is live', () => {
        for (const owner of ['beta\n', '', '  \n']) {
          const dir = genBound({
            '.route/.seats/beta.route': `${PIN_ROUTE}\n`,
            [`${PIN_ROUTE}/.route/owner.serial`]: owner,
          });
          expect(readBind({ dir, env })).toEqual(`0|pin|${PIN_ROUTE}|0|`);
        }
      });
    });

    when('[t3] its route dir is absent, or its first line is empty', () => {
      then('it falls to the branch flag', () => {
        for (const body of ['.route/absent\n', '\n', '   \n']) {
          const dir = genBound({ '.route/.seats/beta.route': body });
          expect(readBind({ dir, env })).toEqual(`0|flag|${FLAG_ROUTE}|0|`);
        }
      });
    });

    when('[t4] the pin cannot be read', () => {
      then('the read is a doubt: code 1, fault pin', () => {
        const dir = genBound({ '.route/.seats/beta.route/keep': '' });
        expect(readBind({ dir, env })).toEqual('1|none||0|pin');
      });

      then('a pin that names a route outside the repo is a doubt too', () => {
        for (const body of ['/etc\n', '../outside\n']) {
          const dir = genBound({ '.route/.seats/beta.route': body });
          expect(readBind({ dir, env })).toEqual('1|none||0|pin');
        }
      });
    });
  });

  given('[case4] the branch flag scan', () => {
    when('[t0] a flag sits under a vendor or temp dir', () => {
      then('it is no bind', () => {
        const routes = [
          'node_modules/pkg/r',
          '.git/x/r',
          '.agent/.actors/a/r',
          '.agent/.cache/r',
          'dist/r',
          '.temp/x/r',
          'temp/x/r',
          'artifact/r',
        ];
        const files: Record<string, string> = {};
        for (const route of routes) files[flagFile(route)] = '';
        const dir = genRepo({ bound: 'none', files });
        expect(readBind({ dir })).toEqual('0|none||0|');
      });
    });

    when('[t1] a flag sits beyond a symlink', () => {
      then('the scan does not follow it', () => {
        const dir = genRepo({ bound: 'none' });
        const far = genRepo({
          bound: 'none',
          files: { [flagFile('far/route')]: '' },
        });
        symlinkSync(far, path.join(dir, 'linked'));
        expect(readBind({ dir })).toEqual('0|none||0|');
      });
    });

    when('[t2] two flags bind the branch', () => {
      then('it reads the first and says multi', () => {
        const dir = genBound({ [flagFile('.behavior/v2.other')]: '' });
        const out = readBind({ dir }).split('|');
        expect(out[0]).toEqual('0');
        expect(out[1]).toEqual('flag');
        expect(out[3]).toEqual('1');
      });
    });

    when('[t3] the route is the repo root itself', () => {
      then('the route is the cwd, named "."', () => {
        const dir = genRepo({
          bound: 'none',
          files: { [`.route/.bind.${BRANCH_FLAT}.flag`]: '' },
        });
        expect(readBind({ dir })).toEqual('0|flag|.|0|');
      });
    });

    when('[t4] the branch name has odd chars', () => {
      then(
        'the flag name follows sanitizeBranchName: a mixed run cuts to its first char',
        () => {
          const dir = genRepo({
            bound: 'none',
            branch: 'fx/a_-b',
            files: { '.behavior/v1/.route/.bind.fx.a_b.flag': '' },
          });
          expect(readBind({ dir })).toEqual('0|flag|.behavior/v1|0|');
        },
      );
    });

    when('[t5] the head is detached', () => {
      then('the read is a doubt: code 1, fault branch', () => {
        const dir = genBound();
        writeFileSync(
          path.join(dir, '.git', 'HEAD'),
          '0123456789abcdef0123456789abcdef01234567\n',
        );
        expect(readBind({ dir })).toEqual('1|none||0|branch');
      });
    });

    when('[t6] no repo root', () => {
      then('there is no bind', () => {
        const out = spawnSync(
          'bash',
          [
            '-c',
            'source "$1"; route_bind_read; echo "$?|$BIND_VIA|$BIND_ROUTE"',
            'x',
            READ,
          ],
          { cwd: '/', encoding: 'utf-8' },
        );
        expect(out.stdout.trim()).toEqual('0|none|');
      });
    });
  });
});
