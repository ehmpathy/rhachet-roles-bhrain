import { spawnSync } from 'child_process';
import {
  copyFileSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  writeFileSync,
} from 'fs';
import { tmpdir } from 'os';
import * as path from 'path';
import { given, then, when } from 'test-fns';

/**
 * .what = proves the fast memory.guard front gives the output of the stock skill, and prices both
 * .why = the front may allow only what stock allows, and hands every payload that might touch claude
 *        native memory to stock. so the exit code, stdout, and stderr must equal stock's on every
 *        payload of the corpus. a live payload carries a transcript_path under ~/.claude, and the
 *        front must still answer it alone: it tests tool_input and cwd, not the whole payload
 */

const FRONT = path.join(__dirname, 'memory.guard.fast.sh');
const STOCK = path.resolve(__dirname, '../../skills/memory.guard.sh');

const REPO = path.resolve(__dirname, '../../../../..');

const genDir = () => {
  const dir = realpathSync(mkdtempSync(path.join(tmpdir(), 'memguard-fast-')));
  mkdirSync(path.join(dir, 'home'), { recursive: true });
  return dir;
};

const asEnv = (dir: string): NodeJS.ProcessEnv => {
  const { BASH_ENV: _a, ENV: _b, CLAUDE_CONFIG_DIR: _c, ...env } = process.env;
  return { ...env, HOME: path.join(dir, 'home') };
};

const run = (input: { argv: string[]; stdin: string; dir?: string }) => {
  const dir = input.dir ?? genDir();
  const started = process.hrtime.bigint();
  const result = spawnSync('bash', input.argv, {
    cwd: REPO, // stock imports the package by name, which only resolves from inside the repo
    input: input.stdin,
    encoding: 'utf-8',
    env: asEnv(dir),
  });
  return {
    exitCode: result.status ?? -1,
    stdout: result.stdout ?? '',
    stderr: result.stderr ?? '',
    wallMs: Number(process.hrtime.bigint() - started) / 1e6,
  };
};
const runStock = (stdin: string) =>
  run({ argv: [STOCK, '--mode', 'hook'], stdin });
const runFront = (stdin: string) =>
  run({ argv: [FRONT, '--mode', 'hook'], stdin });

const asTool = (
  tool_name: string,
  tool_input: Record<string, unknown>,
  cwd = '/home/x/repo',
) =>
  JSON.stringify({
    session_id: 's1',
    hook_event_name: 'PreToolUse',
    tool_name,
    tool_input,
    cwd,
    transcript_path: '/home/x/.claude/projects/-home-x-repo/s1.jsonl',
    tool_use_id: 'u1',
  });

const MEM = '/home/x/.claude/projects/-home-x-repo/memory';

type Case = { name: string; stdin: string; exitCode: number };
const CORPUS: Case[] = [
  {
    name: 'Write to a repo file',
    stdin: asTool('Write', {
      file_path: '/home/x/repo/src/a.ts',
      content: 'hi',
    }),
    exitCode: 0,
  },
  {
    name: 'Write to native memory',
    stdin: asTool('Write', { file_path: `${MEM}/user.md`, content: 'x' }),
    exitCode: 2,
  },
  {
    name: 'Edit of MEMORY.md',
    stdin: asTool('Edit', {
      file_path: `${MEM}/MEMORY.md`,
      old_string: 'a',
      new_string: 'b',
    }),
    exitCode: 2,
  },
  {
    name: 'Write to ~/.claude/settings.json (config, not memory)',
    stdin: asTool('Write', {
      file_path: '/home/x/.claude/settings.json',
      content: '{}',
    }),
    exitCode: 0,
  },
  {
    name: 'Bash ls',
    stdin: asTool('Bash', { command: 'ls -la' }),
    exitCode: 0,
  },
  {
    name: 'Bash redirect into memory',
    stdin: asTool('Bash', { command: `echo hi > ${MEM}/a.md` }),
    exitCode: 2,
  },
  {
    name: 'Bash tee into memory',
    stdin: asTool('Bash', { command: `echo hi | tee ${MEM}/a.md` }),
    exitCode: 2,
  },
  {
    name: 'Bash cp beside memory',
    stdin: asTool('Bash', { command: `cp ${MEM}/a.md /tmp/b.md` }),
    exitCode: 2,
  },
  {
    name: 'Bash cat of settings (allowed, goes to stock)',
    stdin: asTool('Bash', { command: 'cat ~/.claude/settings.json' }),
    exitCode: 0,
  },
  {
    name: 'Bash relative redirect with cwd in memory',
    stdin: asTool('Bash', { command: 'echo hi > a.md' }, MEM),
    exitCode: 2,
  },
  {
    name: 'Bash relative redirect with cwd outside memory',
    stdin: asTool('Bash', { command: 'echo hi > a.md' }),
    exitCode: 0,
  },
  {
    name: 'Bash var redirect beside a memory path',
    stdin: asTool('Bash', { command: `D=${MEM}; echo hi > $D/a.md` }),
    exitCode: 2,
  },
  {
    name: 'json-escaped dot in the path of a memory write',
    stdin: asTool('Bash', {
      command: 'echo hi > /home/x/DOTclaude/projects/p/memory/a.md',
    }).replace('DOT', '\\u002e'),
    exitCode: 2,
  },
  {
    name: 'json-escaped dot, upper-case hex',
    stdin: asTool('Bash', {
      command: 'echo hi > /home/x/DOTclaude/projects/p/memory/a.md',
    }).replace('DOT', '\\u002E'),
    exitCode: 2,
  },
  {
    name: 'escaped slashes in a memory path',
    stdin: `{"tool_name":"Write","tool_input":{"file_path":"\\/home\\/x\\/.claude\\/projects\\/p\\/memory\\/a.md","content":"x"}}`,
    exitCode: 2,
  },
  {
    name: 'pretty json, a memory write',
    stdin: `{\n  "tool_name": "Write",\n  "tool_input": {\n    "file_path": "${MEM}/user.md",\n    "content": "x"\n  }\n}`,
    exitCode: 2,
  },
  {
    name: 'Read tool',
    stdin: asTool('Read', { file_path: `${MEM}/a.md` }),
    exitCode: 0,
  },
  { name: 'empty stdin', stdin: '', exitCode: 0 },
  { name: 'not json', stdin: 'garbage', exitCode: 0 },
  { name: 'no tool_name', stdin: '{"tool_input":{}}', exitCode: 0 },
];

describe('memory.guard.fast', () => {
  jest.setTimeout(240_000);

  given('[case1] a corpus of payloads', () => {
    for (const one of CORPUS)
      then(`same exit, stdout, and stderr as stock for: ${one.name}`, () => {
        const stock = runStock(one.stdin);
        const front = runFront(one.stdin);
        expect(stock.exitCode).toEqual(one.exitCode);
        expect([front.exitCode, front.stdout, front.stderr]).toEqual([
          stock.exitCode,
          stock.stdout,
          stock.stderr,
        ]);
      });

    then(
      'a real native-memory write gets exit 2 and the owl nudge on stderr',
      () => {
        const front = runFront(
          asTool('Write', { file_path: `${MEM}/user.md`, content: 'x' }),
        );
        expect(front.exitCode).toEqual(2);
        expect(front.stderr).toMatch(/on, friend/);
        expect(front.stderr).toMatch(/blocked: write to claude native memory/);
      },
    );
  });

  given(
    '[case1b] a live payload, whose transcript_path sits under ~/.claude',
    () => {
      const sandbox = (() => {
        const dir = realpathSync(
          mkdtempSync(path.join(tmpdir(), 'memguard-box-')),
        );
        const hooksDir = path.join(dir, 'inits', 'claude.hooks');
        const skillsDir = path.join(dir, 'skills');
        mkdirSync(hooksDir, { recursive: true });
        mkdirSync(skillsDir, { recursive: true });
        copyFileSync(FRONT, path.join(hooksDir, 'memory.guard.fast.sh'));
        writeFileSync(
          path.join(skillsDir, 'memory.guard.sh'),
          '#!/usr/bin/env bash\necho "STOCK-CALLED $*"\n',
        );
        return { hooksDir };
      })();
      const alone = path.join(sandbox.hooksDir, 'memory.guard.fast.sh');

      when('[t3] the Edit payload names a repo file', () => {
        then(
          'the front answers alone: exit 0, no output, no stock call',
          () => {
            const out = run({
              argv: [alone, '--mode', 'hook'],
              stdin: asTool('Edit', {
                file_path: '/home/x/repo/src/a.ts',
                old_string: 'a',
                new_string: 'b',
              }),
            });
            expect([out.exitCode, out.stdout, out.stderr]).toEqual([0, '', '']);
          },
        );

        then(
          'it read tool_input and cwd, not the whole payload: transcript_path alone never delegates',
          () => {
            const out = run({
              argv: [alone, '--mode', 'hook'],
              stdin: asTool('Bash', { command: 'git status --short' }),
            });
            expect([out.exitCode, out.stdout, out.stderr]).toEqual([0, '', '']);
          },
        );
      });

      when('[t4] a field names .claude', () => {
        then('the front delegates, with its args', () => {
          for (const stdin of [
            asTool('Write', { file_path: `${MEM}/user.md`, content: 'x' }),
            asTool('Bash', { command: 'cat ~/.claude/settings.json' }),
            asTool('Bash', { command: 'echo hi > a.md' }, MEM),
          ]) {
            const out = run({ argv: [alone, '--mode', 'hook'], stdin });
            expect(out.stdout).toContain('STOCK-CALLED --mode hook');
          }
        });
      });

      when(
        '[t5] the payload is not a json object, or has a real unicode escape, or a field it cannot read plain',
        () => {
          then('the front delegates', () => {
            for (const stdin of [
              '',
              'garbage',
              '[1]',
              '{"tool_name":"Bash","tool_input":{"command":"echo \\u002eclaude"}}',
              '{"tool_input":{"command":"ls","command":"ls"}}',
              '{"tool_input":{"command":null}}',
            ]) {
              const out = run({ argv: [alone, '--mode', 'hook'], stdin });
              expect(out.stdout).toContain('STOCK-CALLED');
            }
          });
        },
      );

      when('[t6] a payload past 8KB that names no memory path', () => {
        then(
          'the front delegates before any scan: a scan of it costs the square of its length',
          () => {
            const out = run({
              argv: [alone, '--mode', 'hook'],
              stdin: asTool('Bash', { command: `echo ${'x'.repeat(160_000)}` }),
            });
            expect(out.stdout).toContain('STOCK-CALLED --mode hook');
          },
        );
      });
    },
  );

  given('[case2] the stock skill beside the front is absent', () => {
    const dir = realpathSync(
      mkdtempSync(path.join(tmpdir(), 'memguard-bare-')),
    );
    const hooksDir = path.join(dir, 'inits', 'claude.hooks');
    mkdirSync(hooksDir, { recursive: true });
    copyFileSync(FRONT, path.join(hooksDir, 'memory.guard.fast.sh'));
    const alone = path.join(hooksDir, 'memory.guard.fast.sh');

    for (const [name, stdin] of [
      [
        'a call that names .claude',
        asTool('Bash', { command: 'cat ~/.claude/settings.json' }),
      ],
      ['a clean call', asTool('Bash', { command: 'ls' })],
    ] as Array<[string, string]>)
      when(`[t3] ${name} runs`, () => {
        then(
          'the front fails closed: exit 2, the malfunction header that names the fix',
          () => {
            const out = run({ argv: [alone, '--mode', 'hook'], stdin });
            expect(out.exitCode).toEqual(2);
            expect(out.stdout).toEqual('');
            expect(out.stderr).toEqual(
              [
                '💥 MalfunctionError: memory.guard front found no stock skill',
                '   ├─ expected = .agent/repo=bhrain/role=learner/skills/memory.guard.sh',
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

  given('[case3] the price of an allow', () => {
    const payloads = {
      bash: asTool('Bash', { command: 'git status --short' }),
      write: asTool('Write', {
        file_path: '/home/x/repo/src/a.ts',
        content: 'export const a = 1;\n',
      }),
      edit: asTool('Edit', {
        file_path: '/home/x/repo/src/a.ts',
        old_string: 'a',
        new_string: 'b',
      }),
    };
    const median = (xs: number[]) =>
      [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)]!;

    for (const [name, stdin] of Object.entries(payloads))
      then(`a ${name} allow is faster than the stock node start`, () => {
        runFront(stdin); // warm
        const fronts = Array.from({ length: 10 }, () => runFront(stdin).wallMs);
        const stocks = Array.from({ length: 3 }, () => runStock(stdin).wallMs);
        expect(median(fronts)).toBeLessThan(median(stocks));
      });

    then('an allow forks no process: one process start, bash itself', () => {
      const probe = spawnSync('strace', ['-V'], { encoding: 'utf-8' });
      if (probe.status !== 0) return;
      const dir = genDir();
      const out = path.join(dir, 'strace.out');
      spawnSync(
        'strace',
        [
          '-f',
          '-qq',
          '-e',
          'trace=execve',
          '-o',
          out,
          'bash',
          FRONT,
          '--mode',
          'hook',
        ],
        { cwd: dir, input: payloads.bash, encoding: 'utf-8', env: asEnv(dir) },
      );
      const starts = readFileSync(out, 'utf-8')
        .split('\n')
        .filter((line) => /execve\(.*\) = 0$/.test(line)).length;
      expect(starts).toEqual(1);
    });
  });
});
