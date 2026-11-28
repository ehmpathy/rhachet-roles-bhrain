import * as path from 'path';
import { given, then, when } from 'test-fns';

import {
  asPassage,
  countOf,
  FAKE_STOCK,
  genRepo,
  genSandbox,
  HOOKS_DIR,
  hasStrace,
  percentile,
  ROUTE,
  run,
  STOCK_BOUNCE,
} from './.test/route.hooks.fast.fixture';

/**
 * .what = proves route.bounce.fast.sh gives the verdict of stock `route.bounce --mode hook` on a
 *         fixture route with no protection, with a protection, and with a passed one, and is cheap
 *         on the no-protection path
 * .why = route.bounce blocks a Write or Edit of an artifact that a guard's `protect:` list names,
 *        until its stone passes. the front proves from the caches that no protection applies, and
 *        hands any protection to the stock skill
 */

const FRONT = path.join(HOOKS_DIR, 'route.bounce.fast.sh');

const asTool = (tool_name: string, tool_input: Record<string, unknown>) =>
  JSON.stringify({
    session_id: 's1',
    hook_event_name: 'PreToolUse',
    tool_name,
    tool_input,
    tool_use_id: 'u1',
  });
const asWrite = (file_path: string) =>
  asTool('Write', { file_path, content: 'x' });
const asEdit = (file_path: string) =>
  asTool('Edit', { file_path, old_string: 'a', new_string: 'b' });

const CACHE = (passed: boolean, route = ROUTE) =>
  JSON.stringify(
    {
      protections: [
        {
          glob: 'src/**',
          stone: '1.alpha',
          guard: `${route}/1.alpha.guard`,
          route,
          passed,
        },
      ],
    },
    null,
    2,
  );
const CACHE_PATH = `${ROUTE}/.route/.bouncer.cache.json`;
const EMPTY = JSON.stringify({ protections: [] }, null, 2);

describe('route.bounce.fast', () => {
  jest.setTimeout(240_000);

  given('[case1] a corpus of payloads on fixture routes', () => {
    type Case = {
      name: string;
      stdin: string;
      build: () => string;
      blocks: boolean;
      env?: Record<string, string>;
    };
    const stones = { '1.alpha': 'a\n' };
    const CORPUS: Case[] = [
      {
        name: 'write, no cache at all',
        stdin: asWrite('src/a.ts'),
        build: () => genRepo({ stones }),
        blocks: false,
      },
      {
        name: 'write, an empty cache',
        stdin: asWrite('src/a.ts'),
        build: () => genRepo({ stones, files: { [CACHE_PATH]: EMPTY } }),
        blocks: false,
      },
      {
        name: 'edit, an empty cache',
        stdin: asEdit('src/a.ts'),
        build: () => genRepo({ stones, files: { [CACHE_PATH]: EMPTY } }),
        blocks: false,
      },
      {
        name: 'write, an absolute path whose parent is absent (stock advises on stderr), an empty cache',
        stdin: asWrite('/tmp/route-fast-absent-parent/x/a.ts'),
        build: () => genRepo({ stones, files: { [CACHE_PATH]: EMPTY } }),
        blocks: false,
      },
      {
        name: 'write, an absolute path whose parent exists, an empty cache',
        stdin: asWrite('/tmp/a.ts'),
        build: () => genRepo({ stones, files: { [CACHE_PATH]: EMPTY } }),
        blocks: false,
      },
      {
        name: 'write, a protection of an unpassed stone: blocked',
        stdin: asWrite('src/a.ts'),
        build: () => genRepo({ stones, files: { [CACHE_PATH]: CACHE(false) } }),
        blocks: true,
      },
      {
        name: 'edit, a protection of an unpassed stone: blocked',
        stdin: asEdit('src/deep/b.ts'),
        build: () => genRepo({ stones, files: { [CACHE_PATH]: CACHE(false) } }),
        blocks: true,
      },
      {
        name: 'write outside the protected glob, a protection present',
        stdin: asWrite('docs/a.md'),
        build: () => genRepo({ stones, files: { [CACHE_PATH]: CACHE(false) } }),
        blocks: false,
      },
      {
        name: 'write, a protection of a passed stone',
        stdin: asWrite('src/a.ts'),
        build: () =>
          genRepo({
            stones,
            passage: asPassage(['1.alpha', 'passed']),
            files: { [CACHE_PATH]: CACHE(true) },
          }),
        blocks: false,
      },
      {
        name: 'write, a protection, an unbound branch',
        stdin: asWrite('src/a.ts'),
        build: () =>
          genRepo({
            bound: 'none',
            stones,
            files: { [CACHE_PATH]: CACHE(false) },
          }),
        blocks: false,
      },
      {
        name: 'a Read tool, a protection present',
        stdin: asTool('Read', { file_path: 'src/a.ts' }),
        build: () => genRepo({ stones, files: { [CACHE_PATH]: CACHE(false) } }),
        blocks: false,
      },
      {
        name: 'a Bash tool, a protection present (bash stays uncovered)',
        stdin: asTool('Bash', { command: 'echo x > src/a.ts' }),
        build: () => genRepo({ stones, files: { [CACHE_PATH]: CACHE(false) } }),
        blocks: false,
      },
      {
        name: 'a corrupt cache',
        stdin: asWrite('src/a.ts'),
        build: () => genRepo({ stones, files: { [CACHE_PATH]: '{not json' } }),
        blocks: false,
      },
      {
        name: 'a cwd cache has a protection (route is the cwd)',
        stdin: asWrite('src/a.ts'),
        build: () =>
          genRepo({
            stones,
            files: { '.route/.bouncer.cache.json': CACHE(false) },
          }),
        blocks: true,
      },
      {
        name: 'empty stdin',
        stdin: '',
        build: () => genRepo({ stones }),
        blocks: false,
      },
      {
        name: 'not json',
        stdin: 'not json',
        build: () => genRepo({ stones }),
        blocks: false,
      },
      {
        name: 'no file_path',
        stdin: asTool('Write', { content: 'x' }),
        build: () => genRepo({ stones, files: { [CACHE_PATH]: CACHE(false) } }),
        blocks: false,
      },
      {
        name: 'the path hidden by a unicode escape',
        stdin:
          '{"tool_name":"Write","tool_input":{"file_path":"src\\u002fa.ts"}}',
        build: () => genRepo({ stones, files: { [CACHE_PATH]: CACHE(false) } }),
        blocks: true,
      },
      {
        name: 'pretty json, a protection present',
        stdin: `{\n  "tool_name": "Write",\n  "tool_input": {\n    "file_path": "src/a.ts"\n  }\n}`,
        build: () => genRepo({ stones, files: { [CACHE_PATH]: CACHE(false) } }),
        blocks: true,
      },
    ];

    then('the corpus has blocked and allowed payloads', () => {
      expect(new Set(CORPUS.map((one) => one.name)).size).toEqual(
        CORPUS.length,
      );
      expect(CORPUS.filter((one) => one.blocks).length).toBeGreaterThanOrEqual(
        4,
      );
    });

    for (const one of CORPUS)
      then(`same exit, stdout, and stderr for: ${one.name}`, () => {
        const front = run({
          argv: [FRONT, '--mode', 'hook'],
          dir: one.build(),
          stdin: one.stdin,
          env: one.env,
        });
        const stock = run({
          argv: [STOCK_BOUNCE, '--mode', 'hook'],
          dir: one.build(),
          stdin: one.stdin,
          env: one.env,
        });
        expect([front.exitCode, front.stdout, front.stderr]).toEqual([
          stock.exitCode,
          stock.stdout,
          stock.stderr,
        ]);
        expect(stock.exitCode === 2).toEqual(one.blocks);
      });
  });

  given('[case2] which caches a front reads', () => {
    const stones = { '1.alpha': 'a\n' };
    const sandbox = genSandbox({
      role: 'driver',
      skills: { 'route.bounce': FAKE_STOCK },
    });
    const front = path.join(sandbox.hooksDir, 'route.bounce.fast.sh');
    const probe = (dir: string, env: Record<string, string> = {}) =>
      run({
        argv: [front, '--mode', 'hook'],
        dir,
        stdin: asWrite('src/a.ts'),
        env,
      });
    const delegated = (out: { stdout: string }) =>
      out.stdout.includes('STOCK-CALLED');

    when('[t0] no cache has a protection', () => {
      then('the front answers alone: exit 0, no output', () => {
        const out = probe(genRepo({ stones, files: { [CACHE_PATH]: EMPTY } }));
        expect([out.exitCode, out.stdout, out.stderr]).toEqual([0, '', '']);
      });
    });

    when('[t1] the branch flag route has a protection', () => {
      then('the front delegates, with its args', () => {
        const out = probe(
          genRepo({ stones, files: { [CACHE_PATH]: CACHE(false) } }),
        );
        expect(out.stdout).toContain('STOCK-CALLED --mode hook');
      });
    });

    when('[t2] the tool is Read', () => {
      then('the front answers alone, whatever the cache says', () => {
        const out = run({
          argv: [front, '--mode', 'hook'],
          dir: genRepo({ stones, files: { [CACHE_PATH]: CACHE(false) } }),
          stdin: asTool('Read', { file_path: 'src/a.ts' }),
        });
        expect([out.exitCode, out.stdout]).toEqual([0, '']);
      });
    });

    when('[t3] a pinned clone, whose pinned route has a protection', () => {
      const build = () =>
        genRepo({
          bound: 'none',
          stones,
          files: {
            '.route/incident.x/1.a.stone': 'a\n',
            '.route/incident.x/.route/.bouncer.cache.json': CACHE(
              false,
              '.route/incident.x',
            ),
            '.route/.seats/beta.route': '.route/incident.x\n',
          },
        });

      then('the front reads the pin and delegates', () => {
        expect(delegated(probe(build(), { ROUTE_OWNER_SEAT: 'beta' }))).toEqual(
          true,
        );
      });

      then(
        'a human shell with no seat has no bind, and the front answers alone',
        () => {
          expect(delegated(probe(build()))).toEqual(false);
        },
      );
    });

    when(
      '[t4] a pinned clone, whose branch flag route has a protection',
      () => {
        then(
          'the front still delegates: stock reads every branch flag, whatever the pin says',
          () => {
            const dir = genRepo({
              bound: 'flag',
              stones,
              files: {
                [CACHE_PATH]: CACHE(false),
                '.route/incident.x/1.a.stone': 'a\n',
                '.route/incident.x/.route/.keep': '',
                '.route/.seats/beta.route': '.route/incident.x\n',
              },
            });
            expect(delegated(probe(dir, { ROUTE_OWNER_SEAT: 'beta' }))).toEqual(
              true,
            );
          },
        );
      },
    );

    when(
      '[t5] the pin of the clone cannot be read, or the key is no driver key',
      () => {
        then('the front delegates', () => {
          const unreadable = genRepo({
            stones,
            files: { '.route/.seats/beta.route/keep': '' },
          });
          expect(
            delegated(probe(unreadable, { ROUTE_OWNER_SEAT: 'beta' })),
          ).toEqual(true);
          const badKey = genRepo({ stones });
          expect(
            delegated(
              probe(badKey, {
                ROUTE_OWNER_SEAT: 'beta',
                ROUTE_BIND_KEY: '../x',
              }),
            ),
          ).toEqual(true);
        });
      },
    );

    when('[t6] the cwd is not in a repo', () => {
      then(
        'the front delegates: stock faults outside a repo, and says so itself',
        () => {
          const out = run({
            argv: [front, '--mode', 'hook'],
            dir: '/',
            stdin: asWrite('src/a.ts'),
          });
          expect(out.stdout).toContain('STOCK-CALLED');
        },
      );
    });
  });

  given('[case3] the stock skill beside the front is absent', () => {
    const sandbox = genSandbox({ role: 'driver' });
    const front = path.join(sandbox.hooksDir, 'route.bounce.fast.sh');

    then(
      'a clean write fails closed: exit 2, the malfunction header that names the fix',
      () => {
        const out = run({
          argv: [front, '--mode', 'hook'],
          dir: genRepo({}),
          stdin: asWrite('src/a.ts'),
        });
        expect(out.exitCode).toEqual(2);
        expect(out.stdout).toEqual('');
        expect(out.stderr).toContain(
          '💥 MalfunctionError: route.bounce front found no stock skill',
        );
        expect(out.stderr).toContain(
          'expected = .agent/repo=bhrain/role=driver/skills/route.bounce.sh',
        );
        expect(out.stderr).toContain('the call stays blocked');
        expect(out.stderr).toContain('npm run build');
        expect(out.stderr).toContain('rhx upgrade');
      },
    );
  });

  given('[case4] the counts and the cost', () => {
    const stones = { '1.alpha': 'a\n' };
    const stdin = asWrite('src/a.ts');

    then(
      'a call with no protection on a pinned clone: one process start, the flag scan',
      () => {
        if (!hasStrace) return;
        const dir = genRepo({
          stones,
          files: {
            [CACHE_PATH]: EMPTY,
            '.route/.seats/beta.route': `${ROUTE}\n`,
          },
        });
        const front = countOf({
          argv: [FRONT, '--mode', 'hook'],
          dir,
          stdin,
          env: { ROUTE_OWNER_SEAT: 'beta' },
        });
        // the scan of the branch flags is one find; the read, the checks, and the exit start no more
        expect(front.starts).toBeLessThanOrEqual(1);
      },
    );

    then('the front beats the stock skill on median wall', () => {
      const dir = genRepo({ stones, files: { [CACHE_PATH]: EMPTY } });
      const fronts = [0, 1, 2, 3, 4, 5].map(
        () => run({ argv: [FRONT, '--mode', 'hook'], dir, stdin }).wallMs,
      );
      const stocks = [0, 1, 2].map(
        () =>
          run({ argv: [STOCK_BOUNCE, '--mode', 'hook'], dir, stdin }).wallMs,
      );
      expect(percentile(fronts, 0.5)).toBeLessThan(percentile(stocks, 0.5));
    });
  });
});
