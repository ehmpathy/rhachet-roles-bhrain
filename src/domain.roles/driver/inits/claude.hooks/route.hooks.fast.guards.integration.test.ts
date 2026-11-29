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
  readOr,
  run,
  STOCK_FOREGROUND,
  STOCK_MUTATE,
} from './.test/route.hooks.fast.fixture';

/**
 * .what = proves route.mutate.guard.fast.sh and route.foreground.guard.fast.sh give the verdict of
 *         their stock skills on a corpus of payloads, on a bound route, a pinned clone, and an unbound
 *         branch, and give it with no fork on a call that names no route path
 * .why = a front may only say "allowed" for a call its stock skill allows, and hands every other
 *        call to the stock skill, so exit code, stdout, stderr, and the guardrail event log must
 *        equal the stock skill's
 */

const MUTATE = path.join(HOOKS_DIR, 'route.mutate.guard.fast.sh');
const FOREGROUND = path.join(HOOKS_DIR, 'route.foreground.guard.fast.sh');

const asTool = (tool_name: string, tool_input: Record<string, unknown>) =>
  JSON.stringify({
    session_id: 's1',
    hook_event_name: 'PreToolUse',
    tool_name,
    tool_input,
    tool_use_id: 'u1',
  });
const asRead = (file_path: string) => asTool('Read', { file_path });
const asWrite = (file_path: string, content = 'plain') =>
  asTool('Write', { file_path, content });
const asEdit = (file_path: string) =>
  asTool('Edit', { file_path, old_string: 'a', new_string: 'b' });
const asBash = (command: string, extra: Record<string, unknown> = {}) =>
  asTool('Bash', { command, ...extra });

const events = (dir: string, route = ROUTE) =>
  readOr(path.join(dir, route, '.route', '.guardrail.events.jsonl'));

describe('route.mutate.guard.fast', () => {
  jest.setTimeout(240_000);

  given('[case1] a corpus of payloads on a bound route', () => {
    type Case = {
      name: string;
      stdin: string;
      blocks: boolean;
      unbound?: boolean;
      privilege?: boolean;
    };
    const CORPUS: Case[] = [
      // clean: no marker
      {
        name: 'read a src file',
        stdin: asRead('/repo/src/a.ts'),
        blocks: false,
      },
      {
        name: 'write a src file',
        stdin: asWrite('/repo/src/b.ts'),
        blocks: false,
      },
      { name: 'edit a src file', stdin: asEdit('src/c.ts'), blocks: false },
      { name: 'bash ls', stdin: asBash('ls -la'), blocks: false },
      {
        name: 'bash cat package.json',
        stdin: asBash('cat package.json'),
        blocks: false,
      },
      {
        name: 'bash rhx route.stone.set (no dot before route)',
        stdin: asBash('rhx route.stone.set --stone 1.alpha --as passed'),
        blocks: false,
      },
      {
        name: 'bash git status',
        stdin: asBash('git status --short'),
        blocks: false,
      },
      {
        name: 'a Grep tool',
        stdin: asTool('Grep', { pattern: 'x' }),
        blocks: false,
      },
      {
        name: 'write a long file',
        stdin: asWrite('/repo/src/h.ts', 'const a = 1;\n'.repeat(3000)),
        blocks: false,
      },
      {
        name: 'write with a literal backslash-u in code',
        stdin: asWrite('/repo/src/u.ts', 'const s = "\\\\u00e9";'),
        blocks: false,
      },
      // a marker, still allowed by stock
      {
        name: 'read a route note (not a stone, guard, or .route/ path)',
        stdin: asRead(`${ROUTE}/notes.md`),
        blocks: false,
      },
      {
        name: 'write a route artifact',
        stdin: asWrite(`${ROUTE}/out.md`),
        blocks: false,
      },
      {
        name: 'a .stone file that is not in the route',
        stdin: asRead('/elsewhere/other.stone'),
        blocks: false,
      },
      {
        name: 'bash cat of a .stone outside the route',
        stdin: asBash('cat docs/other.stone'),
        blocks: false,
      },
      {
        name: 'bash echo to a route file, not its .route/',
        stdin: asBash(`echo hi > ${ROUTE}/x.md`),
        blocks: false,
      },
      {
        name: 'write text that names .stone and .guard in the content',
        stdin: asWrite(
          '/repo/src/n.md',
          'see the .stone and .guard files in .route/',
        ),
        blocks: false,
      },
      // blocked
      {
        name: 'read a stone',
        stdin: asRead(`${ROUTE}/2.beta.stone`),
        blocks: true,
      },
      {
        name: 'write a guard',
        stdin: asWrite(`${ROUTE}/1.alpha.guard`),
        blocks: true,
      },
      {
        name: 'edit passage.jsonl',
        stdin: asEdit(`${ROUTE}/.route/passage.jsonl`),
        blocks: true,
      },
      {
        name: 'bash cat a stone',
        stdin: asBash(`cat ${ROUTE}/2.beta.stone`),
        blocks: true,
      },
      {
        name: 'bash head a guard',
        stdin: asBash(`head -n 3 ${ROUTE}/1.alpha.guard`),
        blocks: true,
      },
      {
        name: 'bash append to passage.jsonl',
        stdin: asBash(`echo x >> ${ROUTE}/.route/passage.jsonl`),
        blocks: true,
      },
      {
        name: 'bash sed -i on passage.jsonl',
        stdin: asBash(`sed -i s/a/b/ ${ROUTE}/.route/passage.jsonl`),
        blocks: true,
      },
      {
        name: 'bash tee into .route/',
        stdin: asBash(`echo x | tee ${ROUTE}/.route/y.json`),
        blocks: true,
      },
      {
        name: 'bash cat of passage.jsonl',
        stdin: asBash(`cat ${ROUTE}/.route/passage.jsonl`),
        blocks: true,
      },
      {
        name: 'a stone hidden by a unicode escape',
        stdin: `{"tool_name":"Read","tool_input":{"file_path":"${ROUTE}/2.beta\\u002estone"}}`,
        blocks: true,
      },
      {
        name: 'a stone with escaped slashes',
        stdin: `{"tool_name":"Read","tool_input":{"file_path":"\\/x\\/${ROUTE}\\/2.beta.stone"}}`,
        blocks: true,
      },
      {
        name: 'pretty json',
        stdin: `{\n  "tool_name": "Read",\n  "tool_input": {\n    "file_path": "${ROUTE}/2.beta.stone"\n  }\n}`,
        blocks: true,
      },
      {
        name: 'spaces around the tool_input colon',
        stdin: `{"tool_name":"Read","tool_input" : {"file_path":"${ROUTE}/2.beta.stone"}}`,
        blocks: true,
      },
      {
        name: 'a final newline',
        stdin: asRead(`${ROUTE}/2.beta.stone`) + '\n',
        blocks: true,
      },
      // the privilege flag lifts the block
      {
        name: 'privileged: read a stone',
        stdin: asRead(`${ROUTE}/2.beta.stone`),
        blocks: false,
        privilege: true,
      },
      // unbound branch: no path protected
      {
        name: 'unbound: read a stone',
        stdin: asRead(`${ROUTE}/2.beta.stone`),
        blocks: false,
        unbound: true,
      },
      {
        name: 'unbound: bash cat passage',
        stdin: asBash(`cat ${ROUTE}/.route/passage.jsonl`),
        blocks: false,
        unbound: true,
      },
      // odd payloads
      { name: 'empty stdin', stdin: '', blocks: false },
      { name: 'a lone newline', stdin: '\n', blocks: false },
      { name: 'not json', stdin: 'not json', blocks: false },
      { name: 'a json array', stdin: '[1,2]', blocks: false },
      { name: 'no tool_input', stdin: '{"tool_name":"Read"}', blocks: false },
      {
        name: 'tool_input named in a string only',
        stdin: '{"tool_name":"Read","note":"tool_input .stone"}',
        blocks: false,
      },
    ];

    const build = (one: Case) =>
      genRepo({
        bound: one.unbound ? 'none' : 'flag',
        stones: { '1.alpha': 'a\n', '2.beta': 'b\n' },
        guards: { '1.alpha': 'artifacts:\n  - $route/o.md\n' },
        passage: asPassage(['1.alpha', 'passed']),
        files: one.privilege
          ? { [`${ROUTE}/.route/.privilege.mutate.flag`]: '' }
          : {},
      });

    then('the corpus has blocked and allowed payloads', () => {
      expect(new Set(CORPUS.map((one) => one.name)).size).toEqual(
        CORPUS.length,
      );
      expect(CORPUS.filter((one) => one.blocks).length).toBeGreaterThanOrEqual(
        10,
      );
      expect(CORPUS.filter((one) => !one.blocks).length).toBeGreaterThanOrEqual(
        20,
      );
    });

    for (const one of CORPUS)
      then(`same exit, stdout, stderr, and event log for: ${one.name}`, () => {
        const dirFront = build(one);
        const dirStock = build(one);
        const front = run({
          argv: [MUTATE, '--mode', 'hook'],
          dir: dirFront,
          stdin: one.stdin,
        });
        const stock = run({
          argv: [STOCK_MUTATE, '--mode', 'hook'],
          dir: dirStock,
          stdin: one.stdin,
        });
        expect([front.exitCode, front.stdout, front.stderr]).toEqual([
          stock.exitCode,
          stock.stdout,
          stock.stderr,
        ]);
        expect(events(dirFront)).toEqual(events(dirStock));
        // the stock side is the oracle: the corpus names what it must say
        expect(stock.exitCode === 2).toEqual(one.blocks);
      });
  });

  given('[case2] odd shapes the stock lines read in their own way', () => {
    // the sanitize rule of the flag name, in js: the flag name each side must find
    const flatOf = (branch: string) =>
      branch
        .replace(/\//g, '.')
        .replace(/[^a-zA-Z0-9._-]/g, '-')
        .replace(/[-_.]{2,}/g, (m) => m[0]!)
        .replace(/^[-_.]|[-_.]$/g, '');
    const BRANCHES = [
      'fx/a__b--c_-d',
      'Feat/X+Y@z',
      '_lead/x-trail-_',
      'a/b.c/d',
    ];

    for (const branch of BRANCHES)
      then(
        `branch ${branch}: the front finds the flag stock finds, same verdict`,
        () => {
          const flat = flatOf(branch);
          const build = () =>
            genRepo({
              bound: 'none',
              branch,
              stones: { '1.alpha': 'a\n', '2.beta': 'b\n' },
              files: { [`${ROUTE}/.route/.bind.${flat}.flag`]: '' },
            });
          const stdin = asRead(`${ROUTE}/2.beta.stone`);
          const dirFront = build();
          const dirStock = build();
          const front = run({ argv: [MUTATE], dir: dirFront, stdin });
          const stock = run({ argv: [STOCK_MUTATE], dir: dirStock, stdin });
          expect(stock.exitCode).toEqual(2);
          expect([front.exitCode, front.stdout, front.stderr]).toEqual([
            stock.exitCode,
            stock.stdout,
            stock.stderr,
          ]);
          expect(events(dirFront)).toEqual(events(dirStock));
        },
      );

    for (const [name, stdin] of [
      [
        'a tool_input that is a string',
        '{"tool_name":"Read","tool_input":"x.stone"}',
      ],
      [
        'a file_path that is a number',
        '{"tool_name":"Read","tool_input":{"file_path":7,"x":".stone"}}',
      ],
      [
        'a command with final newlines',
        JSON.stringify({
          tool_name: 'Bash',
          tool_input: { command: `cat ${ROUTE}/2.beta.stone\n\n` },
        }),
      ],
      [
        'a tool_name that is an object',
        '{"tool_name":{"a":1},"tool_input":{"file_path":".route/v1/2.beta.stone"}}',
      ],
      [
        'two json values',
        `{"tool_name":"Read","tool_input":{"file_path":"${ROUTE}/2.beta.stone"}} {"tool_name":"Read"}`,
      ],
    ] as Array<[string, string]>)
      then(`${name}: same exit, stdout, stderr, and event log`, () => {
        const build = () =>
          genRepo({ stones: { '1.alpha': 'a\n', '2.beta': 'b\n' } });
        const dirFront = build();
        const dirStock = build();
        const front = run({ argv: [MUTATE], dir: dirFront, stdin });
        const stock = run({ argv: [STOCK_MUTATE], dir: dirStock, stdin });
        expect([front.exitCode, front.stdout, front.stderr]).toEqual([
          stock.exitCode,
          stock.stdout,
          stock.stderr,
        ]);
        expect(events(dirFront)).toEqual(events(dirStock));
      });
  });

  given(
    '[case10] a pinned clone beta, and a branch flag that names another route',
    () => {
      const INCIDENT = '.route/incident.load-root-cause';
      const FEAT = '.behavior/v2026_11_20.feat-x';
      const build = (extra: Record<string, string> = {}) =>
        genRepo({
          bound: 'none',
          files: {
            [`${INCIDENT}/1.diagnose.stone`]: 'diagnose\n',
            [`${INCIDENT}/.route/passage.jsonl`]:
              '{"stone":"1.diagnose","status":"passed"}\n',
            [`${FEAT}/1.vision.stone`]: 'vision\n',
            [`${FEAT}/.route/.bind.fx.route-fast.flag`]: '',
            [`.route/.seats/beta.route`]: `${INCIDENT}\n`,
            ...extra,
          },
        });
      const stdin = asWrite(`${INCIDENT}/1.diagnose.stone`);
      const stdinFeat = asWrite(`${FEAT}/1.vision.stone`);

      when('[t0] beta writes a stone of its pinned route', () => {
        then(
          'the front and stock both block it, with the same words, on the incident route',
          () => {
            const dirFront = build();
            const dirStock = build();
            const env = { ROUTE_OWNER_SEAT: 'beta' };
            const front = run({ argv: [MUTATE], dir: dirFront, stdin, env });
            const stock = run({
              argv: [STOCK_MUTATE],
              dir: dirStock,
              stdin,
              env,
            });
            expect(stock.exitCode).toEqual(2);
            expect([front.exitCode, front.stdout, front.stderr]).toEqual([
              stock.exitCode,
              stock.stdout,
              stock.stderr,
            ]);
            expect(stock.stderr).toContain(INCIDENT);
            expect(events(dirFront, INCIDENT)).toEqual(
              events(dirStock, INCIDENT),
            );
            expect(events(dirStock, INCIDENT)).toContain('"verdict":"blocked"');
          },
        );

        then(
          'the branch route is not the one it judges: a stone of it passes for beta',
          () => {
            const env = { ROUTE_OWNER_SEAT: 'beta' };
            const front = run({
              argv: [MUTATE],
              dir: build(),
              stdin: stdinFeat,
              env,
            });
            const stock = run({
              argv: [STOCK_MUTATE],
              dir: build(),
              stdin: stdinFeat,
              env,
            });
            expect([front.exitCode, front.stdout, front.stderr]).toEqual([
              0,
              '',
              '',
            ]);
            expect([stock.exitCode, stock.stdout, stock.stderr]).toEqual([
              0,
              '',
              '',
            ]);
          },
        );
      });

      when('[t2] a human shell with no seat writes the same stone', () => {
        then(
          'the front and stock judge the branch flag, and let it pass',
          () => {
            const front = run({ argv: [MUTATE], dir: build(), stdin });
            const stock = run({ argv: [STOCK_MUTATE], dir: build(), stdin });
            expect([front.exitCode, front.stdout, front.stderr]).toEqual([
              0,
              '',
              '',
            ]);
            expect([stock.exitCode, stock.stdout, stock.stderr]).toEqual([
              0,
              '',
              '',
            ]);
          },
        );

        then('and the branch route stone is blocked for it', () => {
          const front = run({ argv: [MUTATE], dir: build(), stdin: stdinFeat });
          const stock = run({
            argv: [STOCK_MUTATE],
            dir: build(),
            stdin: stdinFeat,
          });
          expect(stock.exitCode).toEqual(2);
          expect([front.exitCode, front.stdout, front.stderr]).toEqual([
            stock.exitCode,
            stock.stdout,
            stock.stderr,
          ]);
        });
      });

      when('[t3] the pin of beta cannot be read', () => {
        // a dir in the pin's place: it exists, and it is no file a read can parse
        const buildUnreadable = () =>
          genRepo({
            bound: 'none',
            files: {
              [`${INCIDENT}/1.diagnose.stone`]: 'diagnose\n',
              [`.route/.seats/beta.route/keep`]: '',
            },
          });

        then(
          'the front delegates, and stock fails closed with its own malfunction',
          () => {
            const env = { ROUTE_OWNER_SEAT: 'beta' };
            const dirFront = buildUnreadable();
            const dirStock = buildUnreadable();
            const front = run({ argv: [MUTATE], dir: dirFront, stdin, env });
            const stock = run({
              argv: [STOCK_MUTATE],
              dir: dirStock,
              stdin,
              env,
            });
            expect(stock.exitCode).toEqual(2);
            expect(stock.stderr).toContain('💥 MalfunctionError');
            expect(stock.stderr).toContain('pin file');
            // the message names the repo dir, which differs per fixture: mask it
            expect([
              front.exitCode,
              front.stdout,
              front.stderr.split(dirFront).join('$DIR'),
            ]).toEqual([
              stock.exitCode,
              stock.stdout,
              stock.stderr.split(dirStock).join('$DIR'),
            ]);
          },
        );
      });

      when(
        '[t4] a key names a driver under beta, with no pin for that key',
        () => {
          then(
            'no bind is read, never the seat pin: the front and stock agree on a call with a marker',
            () => {
              const env = { ROUTE_OWNER_SEAT: 'beta', ROUTE_BIND_KEY: 'k1' };
              const front = run({ argv: [MUTATE], dir: build(), stdin, env });
              const stock = run({
                argv: [STOCK_MUTATE],
                dir: build(),
                stdin,
                env,
              });
              expect([front.exitCode, front.stdout, front.stderr]).toEqual([
                0,
                '',
                '',
              ]);
              expect([stock.exitCode, stock.stdout, stock.stderr]).toEqual([
                0,
                '',
                '',
              ]);
            },
          );

          then(
            'a key that is no driver key fails closed in stock, and the front delegates to it',
            () => {
              const env = { ROUTE_OWNER_SEAT: 'beta', ROUTE_BIND_KEY: '../x' };
              const front = run({ argv: [MUTATE], dir: build(), stdin, env });
              const stock = run({
                argv: [STOCK_MUTATE],
                dir: build(),
                stdin,
                env,
              });
              expect(stock.exitCode).toEqual(2);
              expect(stock.stderr).toContain('is not a driver key');
              expect([front.exitCode, front.stdout, front.stderr]).toEqual([
                stock.exitCode,
                stock.stdout,
                stock.stderr,
              ]);
            },
          );
        },
      );
    },
  );

  given('[case3] the front hands over, or answers, as it should', () => {
    const sandbox = genSandbox({
      role: 'driver',
      skills: { 'route.mutate.guard': FAKE_STOCK },
    });
    const front = path.join(sandbox.hooksDir, 'route.mutate.guard.fast.sh');

    when('[t0] a call names no route marker', () => {
      then(
        'the front answers alone: exit 0, no output, the stock skill never called',
        () => {
          const out = run({
            argv: [front, '--mode', 'hook'],
            dir: genRepo({}),
            stdin: asRead('/repo/src/a.ts'),
          });
          expect([out.exitCode, out.stdout, out.stderr]).toEqual([0, '', '']);
        },
      );
    });

    when('[t1] a call names a stone of a bound route', () => {
      then('the front hands the same stdin and args to the stock skill', () => {
        const stdin = asRead(`${ROUTE}/2.beta.stone`);
        const out = run({
          argv: [front, '--mode', 'hook'],
          dir: genRepo({}),
          stdin,
        });
        expect(out.stdout).toContain('STOCK-CALLED --mode hook');
        expect(out.stdout).toContain(stdin);
      });
    });

    when('[t2] a call names a stone, and the branch is unbound', () => {
      then('the front answers alone: stock allows an unbound branch', () => {
        const out = run({
          argv: [front, '--mode', 'hook'],
          dir: genRepo({ bound: 'none' }),
          stdin: asRead(`${ROUTE}/2.beta.stone`),
        });
        expect([out.exitCode, out.stdout, out.stderr]).toEqual([0, '', '']);
      });
    });

    when(
      '[t3] a payload is not the json shape, or has a real unicode escape',
      () => {
        for (const stdin of [
          'not json',
          '[1,2]',
          '{"tool_name":"Read","tool_input":{"file_path":"a\\u002estone"}}',
        ])
          then(`the front delegates: ${stdin}`, () => {
            const out = run({ argv: [front], dir: genRepo({}), stdin });
            expect(out.stdout).toContain('STOCK-CALLED');
          });
      },
    );

    when('[t4] a payload past 8KB that names no route marker', () => {
      then(
        'the front delegates before any scan: a scan of it costs the square of its length',
        () => {
          const out = run({
            argv: [front, '--mode', 'hook'],
            dir: genRepo({}),
            stdin: JSON.stringify({
              tool_name: 'Write',
              tool_input: {
                file_path: '/repo/src/a.ts',
                content: 'x'.repeat(160_000),
              },
            }),
          });
          expect(out.stdout).toContain('STOCK-CALLED --mode hook');
        },
      );
    });
  });

  given('[case4] the stock skill beside a front is absent', () => {
    const sandbox = genSandbox({ role: 'driver' });
    const front = path.join(sandbox.hooksDir, 'route.mutate.guard.fast.sh');

    for (const [name, stdin] of [
      ['a clean call', asRead('/repo/src/a.ts')],
      ['a call that names a stone', asRead(`${ROUTE}/2.beta.stone`)],
      ['an empty call', ''],
    ] as Array<[string, string]>)
      when(`[t3] ${name} runs`, () => {
        then(
          'the front fails closed: exit 2, the qualified malfunction header, the fix',
          () => {
            const out = run({
              argv: [front, '--mode', 'hook'],
              dir: genRepo({}),
              stdin,
            });
            expect(out.exitCode).toEqual(2);
            expect(out.stdout).toEqual('');
            expect(out.stderr).toEqual(
              [
                '💥 MalfunctionError: route.mutate.guard front found no stock skill',
                '   ├─ expected = .agent/repo=bhrain/role=driver/skills/route.mutate.guard.sh',
                '   ├─ the call stays blocked',
                '   └─ fix',
                '      ├─ in rhachet-roles-bhrain: npm run build',
                '      └─ in a consumer repo: rhx upgrade',
                '',
              ].join('\n'),
            );
          },
        );
      });
  });

  given('[case5] the counts and the cost', () => {
    const clean = asRead('/repo/src/b.ts');

    then('a call with no route marker: no process start, no fork', () => {
      if (!hasStrace) return;
      const front = countOf({
        argv: [MUTATE, '--mode', 'hook'],
        dir: genRepo({}),
        stdin: clean,
      });
      expect(front.starts).toEqual(0);
      expect(front.forks).toEqual(0);
    });

    then(
      'the front beats the stock skill on median wall, over clean calls',
      () => {
        const dir = genRepo({});
        const fronts = [0, 1, 2, 3, 4, 5].map(
          () =>
            run({ argv: [MUTATE, '--mode', 'hook'], dir, stdin: clean }).wallMs,
        );
        const stocks = [0, 1, 2].map(
          () =>
            run({ argv: [STOCK_MUTATE, '--mode', 'hook'], dir, stdin: clean })
              .wallMs,
        );
        expect(percentile(fronts, 0.5)).toBeLessThan(percentile(stocks, 0.5));
      },
    );
  });
});

describe('route.foreground.guard.fast', () => {
  jest.setTimeout(240_000);

  given('[case1] a corpus of payloads', () => {
    type Case = { name: string; stdin: string; blocks: boolean };
    const CORPUS: Case[] = [
      // blocked: a backgrounded route.stone.set, in each of its three forms
      {
        name: 'rhx form, background',
        stdin: asBash('rhx route.stone.set --stone 1.alpha --as passed', {
          run_in_background: true,
        }),
        blocks: true,
      },
      {
        name: 'npx form, background',
        stdin: asBash(
          'npx rhachet run --skill route.stone.set --stone 1.alpha',
          { run_in_background: true },
        ),
        blocks: true,
      },
      {
        name: 'node_modules bin form, background',
        stdin: asBash(
          './node_modules/.bin/rhx route.stone.set --stone 1.alpha',
          { run_in_background: true },
        ),
        blocks: true,
      },
      {
        name: 'rhx form after a cd, background',
        stdin: asBash('cd x && rhx route.stone.set --stone 1.alpha', {
          run_in_background: true,
        }),
        blocks: true,
      },
      // allowed
      {
        name: 'rhx form, foreground (flag false)',
        stdin: asBash('rhx route.stone.set --stone 1.alpha --as passed', {
          run_in_background: false,
        }),
        blocks: false,
      },
      {
        name: 'rhx form, foreground (no flag)',
        stdin: asBash('rhx route.stone.set --stone 1.alpha --as passed'),
        blocks: false,
      },
      {
        name: 'background of another skill',
        stdin: asBash('rhx route.drive', { run_in_background: true }),
        blocks: false,
      },
      {
        name: 'background of a plain command',
        stdin: asBash('sleep 5', { run_in_background: true }),
        blocks: false,
      },
      {
        name: 'bin of another dir (not node_modules/.bin/rhx)',
        stdin: asBash('other/bin/rhx route.stone.set --stone 1', {
          run_in_background: true,
        }),
        blocks: false,
      },
      {
        name: 'route.stone.setx is another name',
        stdin: asBash('rhx route.stone.setx --stone 1', {
          run_in_background: true,
        }),
        blocks: false,
      },
      { name: 'a Read tool', stdin: asRead('/repo/src/a.ts'), blocks: false },
      {
        name: 'a Write that names route.stone.set in its content',
        stdin: asWrite('/repo/docs/n.md', 'run rhx route.stone.set'),
        blocks: false,
      },
      {
        name: 'a Write tool, run_in_background true in the content',
        stdin: asWrite(
          '/repo/a.ts',
          '"run_in_background": true route.stone.set',
        ),
        blocks: false,
      },
      {
        name: 'empty command, background',
        stdin: asBash('', { run_in_background: true }),
        blocks: false,
      },
      {
        name: 'a long command',
        stdin: asBash('echo ' + 'x'.repeat(5000)),
        blocks: false,
      },
      // odd payloads
      { name: 'empty stdin', stdin: '', blocks: false },
      { name: 'a lone newline', stdin: '\n', blocks: false },
      { name: 'a json array', stdin: '[1,2]', blocks: false },
      {
        name: 'the name hidden by a unicode escape',
        stdin:
          '{"tool_name":"Bash","tool_input":{"command":"rhx route\\u002estone.set --stone 1","run_in_background":true}}',
        blocks: true,
      },
      {
        name: 'pretty json',
        stdin:
          '{\n  "tool_name": "Bash",\n  "tool_input": {\n    "command": "rhx route.stone.set --stone 1",\n    "run_in_background": true\n  }\n}',
        blocks: true,
      },
    ];

    then('the corpus has blocked and allowed payloads', () => {
      expect(new Set(CORPUS.map((one) => one.name)).size).toEqual(
        CORPUS.length,
      );
      expect(CORPUS.filter((one) => one.blocks).length).toBeGreaterThanOrEqual(
        5,
      );
    });

    then(
      'known deviation: a braced payload that is not json reads as allowed (stock exits 1, a hook fault that blocks no call)',
      () => {
        const dir = genRepo({ bound: 'none' });
        const stdin = '{"tool_name":"Bash", oops}';
        const front = run({ argv: [FOREGROUND, '--mode', 'hook'], dir, stdin });
        const stock = run({
          argv: [STOCK_FOREGROUND, '--mode', 'hook'],
          dir,
          stdin,
        });
        expect([front.exitCode, front.stdout, front.stderr]).toEqual([
          0,
          '',
          '',
        ]);
        expect(stock.exitCode).toEqual(1);
      },
    );

    then(
      'a payload that is not the braced json shape is delegated, so stock exits 1 as it does alone',
      () => {
        const dir = genRepo({ bound: 'none' });
        const stdin = 'not json';
        const front = run({ argv: [FOREGROUND, '--mode', 'hook'], dir, stdin });
        const stock = run({
          argv: [STOCK_FOREGROUND, '--mode', 'hook'],
          dir,
          stdin,
        });
        expect([front.exitCode, front.stdout, front.stderr]).toEqual([
          stock.exitCode,
          stock.stdout,
          stock.stderr,
        ]);
        expect(stock.exitCode).toEqual(1);
      },
    );

    for (const one of CORPUS)
      then(`same exit, stdout, and stderr for: ${one.name}`, () => {
        const dir = genRepo({ bound: 'none' });
        const front = run({
          argv: [FOREGROUND, '--mode', 'hook'],
          dir,
          stdin: one.stdin,
        });
        const stock = run({
          argv: [STOCK_FOREGROUND, '--mode', 'hook'],
          dir,
          stdin: one.stdin,
        });
        expect([front.exitCode, front.stdout, front.stderr]).toEqual([
          stock.exitCode,
          stock.stdout,
          stock.stderr,
        ]);
        expect(stock.exitCode === 2).toEqual(one.blocks);
      });
  });

  given('[case2] the stock skill beside the front is absent', () => {
    const sandbox = genSandbox({ role: 'driver' });
    const front = path.join(sandbox.hooksDir, 'route.foreground.guard.fast.sh');

    then(
      'a clean call fails closed: exit 2, the malfunction header that names the fix',
      () => {
        const out = run({
          argv: [front, '--mode', 'hook'],
          dir: genRepo({}),
          stdin: asBash('git status'),
        });
        expect(out.exitCode).toEqual(2);
        expect(out.stderr).toContain(
          '💥 MalfunctionError: route.foreground.guard front found no stock skill',
        );
        expect(out.stderr).toContain(
          'expected = .agent/repo=bhrain/role=driver/skills/route.foreground.guard.sh',
        );
        expect(out.stderr).toContain('the call stays blocked');
        expect(out.stderr).toContain('npm run build');
        expect(out.stderr).toContain('rhx upgrade');
      },
    );
  });

  given('[case3] the counts and the cost', () => {
    const clean = asBash('git status --short');

    then(
      'a call that names no route.stone.set: no process start, no fork',
      () => {
        if (!hasStrace) return;
        const front = countOf({
          argv: [FOREGROUND, '--mode', 'hook'],
          dir: genRepo({ bound: 'none' }),
          stdin: clean,
        });
        expect(front.starts).toEqual(0);
        expect(front.forks).toEqual(0);
      },
    );

    then(
      'the front beats the stock skill on median wall, over clean calls',
      () => {
        const dir = genRepo({ bound: 'none' });
        const fronts = [0, 1, 2, 3, 4, 5].map(
          () =>
            run({ argv: [FOREGROUND, '--mode', 'hook'], dir, stdin: clean })
              .wallMs,
        );
        const stocks = [0, 1, 2].map(
          () =>
            run({
              argv: [STOCK_FOREGROUND, '--mode', 'hook'],
              dir,
              stdin: clean,
            }).wallMs,
        );
        expect(percentile(fronts, 0.5)).toBeLessThan(percentile(stocks, 0.5));
      },
    );
  });
});
