import { spawnSync } from 'child_process';
import { mkdtempSync, realpathSync } from 'fs';
import { tmpdir } from 'os';
import * as path from 'path';
import { given, then, when } from 'test-fns';

/**
 * .what = proves the isolated `cli/route.drive` entry is light and says what the barrel says
 * .why = every boot and every turn end runs route.drive. the entry exists to skip the barrel's
 *        ~1,350 modules, so a count over the cap means a heavy import slipped back in
 *
 * .note = runs the built entry from dist, as the skill does; build first
 */

const REPO = path.resolve(__dirname, '../../..');
const ENTRY = path.join(REPO, 'dist/contract/cli/route.drive.js');
const BARREL = path.join(REPO, 'dist/contract/cli/route.js');
/**
 * .note = measured: the entry loads ~763 modules (the barrel ~1,350). most come from the static
 *         imports of stepRouteDrive (~266 route ops, ~25 review ops, ~430 packages). the 250 target
 *         is not met until stepRouteDrive imports its bound-only paths lazily. the ceiling below
 *         guards the gain so far: no heavy import may slip back in
 */
const MODULE_CAP = 850;

const genGitDir = () => {
  const dir = realpathSync(mkdtempSync(path.join(tmpdir(), 'route-drive-')));
  const git = (...args: string[]) =>
    spawnSync(
      'git',
      ['-c', 'user.name=fx', '-c', 'user.email=fx@example.com', ...args],
      { cwd: dir, encoding: 'utf-8' },
    );
  git('init', '-q', '-b', 'fx/unbound');
  git('commit', '-q', '--allow-empty', '-m', 'fx');
  return dir;
};

const runEntry = (input: {
  file: string;
  args: string[];
  cwd: string;
  report?: boolean;
}) => {
  const code = [
    `process.chdir(${JSON.stringify(input.cwd)});`,
    `const m = require(${JSON.stringify(input.file)});`,
    input.report
      ? `process.on('exit', () => process.stderr.write('MODULES=' + Object.keys(require.cache).length + '\\n'));`
      : '',
    `m.routeDrive();`,
  ].join('\n');
  const out = spawnSync('node', ['-e', code, '--', ...input.args], {
    cwd: input.cwd,
    encoding: 'utf-8',
    env: { ...process.env, ROUTE_OWNER_SEAT: '', ROUTEWORK_SEAT: '' },
  });
  return {
    exitCode: out.status ?? -1,
    stdout: out.stdout ?? '',
    stderr: out.stderr ?? '',
  };
};

describe('cli/route.drive', () => {
  jest.setTimeout(120_000);

  given('[case1] the isolated entry', () => {
    when('[t0] it runs a hook call on an unbound branch', () => {
      const dir = genGitDir();

      then(`it loads under ${MODULE_CAP} modules`, () => {
        const out = runEntry({
          file: ENTRY,
          args: ['--when', 'hook.onBoot'],
          cwd: dir,
          report: true,
        });
        const count = Number(/MODULES=(\d+)/.exec(out.stderr)?.[1]);
        expect(count).toBeGreaterThan(0);
        expect(count).toBeLessThan(MODULE_CAP);
      });

      then('it loads no review brain', () => {
        const out = spawnSync(
          'node',
          [
            '-e',
            `require(${JSON.stringify(ENTRY)}); console.log('BRAINS=' + JSON.stringify(Object.keys(require.cache).filter((k) => /node_modules.*(@anthropic-ai|openai|rhachet-brains)/.test(k)).map((k) => k.slice(k.lastIndexOf('node_modules')))))`,
          ],
          { cwd: REPO, encoding: 'utf-8' },
        );
        // a marked line, so stray stdout cannot read as a count; a fault names each module
        const brains = JSON.parse(
          /BRAINS=(\[.*\])/.exec(out.stdout)?.[1] ?? 'null',
        );
        expect(brains).toEqual([]);
      });

      then('the barrel loads far more, which is why the entry exists', () => {
        const out = runEntry({
          file: BARREL,
          args: ['--when', 'hook.onBoot'],
          cwd: dir,
          report: true,
        });
        const count = Number(/MODULES=(\d+)/.exec(out.stderr)?.[1]);
        expect(count).toBeGreaterThan(MODULE_CAP);
      });
    });
  });

  given('[case2] an unbound branch', () => {
    const dir = genGitDir();

    when('[t0] the call is a hook', () => {
      then('it is silent: exit 0, no output', () => {
        const out = runEntry({
          file: ENTRY,
          args: ['--when', 'hook.onBoot'],
          cwd: dir,
        });
        expect([out.exitCode, out.stdout, out.stderr]).toEqual([0, '', '']);
      });
    });

    when('[t1] a person runs it by hand', () => {
      then('it says it does not know the route', () => {
        const out = runEntry({ file: ENTRY, args: [], cwd: dir });
        expect(out.exitCode).toEqual(0);
        expect(out.stdout).toMatch(/dunno/i);
      });
    });
  });

  given('[case3] a value flag typed bare', () => {
    const dir = genGitDir();

    when('[t0] --route has no value', () => {
      then(
        'the entry and the barrel refuse with the same words and code',
        () => {
          const entry = runEntry({ file: ENTRY, args: ['--route'], cwd: dir });
          const barrel = runEntry({
            file: BARREL,
            args: ['--route'],
            cwd: dir,
          });
          expect(entry.exitCode).toEqual(2);
          expect(entry).toEqual(barrel);
        },
      );
    });
  });
});
