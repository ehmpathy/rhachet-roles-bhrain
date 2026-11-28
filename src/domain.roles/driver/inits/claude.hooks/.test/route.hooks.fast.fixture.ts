import { spawnSync } from 'child_process';
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  symlinkSync,
  writeFileSync,
} from 'fs';
import { tmpdir } from 'os';
import * as path from 'path';

/**
 * .what = the shared fixture of the route fast-front suites: a throwaway git repo with one route,
 *         bound by the branch flag or by a seat pin, and the runners of a front and of its stock twin
 * .why = each front may differ from its stock skill in cost alone, so every suite builds the same
 *        fixtures the same way and runs front and stock on the same payload
 * .note = lives in a `.test/` dir, so the build leaves it out of dist
 */

export const REPO_ROOT = path.resolve(__dirname, '../../../../../..');
export const HOOKS_DIR = path.resolve(__dirname, '..');
export const SKILLS_DIR = path.resolve(HOOKS_DIR, '../../skills');
export const LEARNER_HOOKS_DIR = path.resolve(
  HOOKS_DIR,
  '../../../learner/inits/claude.hooks',
);
export const LEARNER_SKILLS_DIR = path.resolve(
  LEARNER_HOOKS_DIR,
  '../../skills',
);
export const STOCK_DRIVE = path.join(SKILLS_DIR, 'route.drive.sh');
export const STOCK_MUTATE = path.join(SKILLS_DIR, 'route.mutate.guard.sh');
export const STOCK_FOREGROUND = path.join(
  SKILLS_DIR,
  'route.foreground.guard.sh',
);
export const STOCK_BOUNCE = path.join(SKILLS_DIR, 'route.bounce.sh');
export const STOCK_MEMORY = path.join(LEARNER_SKILLS_DIR, 'memory.guard.sh');

export const BRANCH = 'fx/route-fast';
export const BRANCH_FLAT = 'fx.route-fast';
export const ROUTE = '.route/v1';

export type Passage = Record<string, unknown>;

/**
 * .what = a git repo with one route, bound by flag, by seat pin, or not at all
 * .note = the repo's node_modules names this package, so the stock `route.drive.sh`
 *         (`import('rhachet-roles-bhrain/cli/route.drive')`) loads the built dist from any cwd
 */
export const genRepo = (input: {
  bound?: 'flag' | 'pin' | 'none';
  stones?: Record<string, string>;
  guards?: Record<string, string>;
  passage?: Passage[];
  files?: Record<string, string>;
  branch?: string;
}): string => {
  const dir = realpathSync(mkdtempSync(path.join(tmpdir(), 'route-fast-')));
  spawnSync('git', ['init', '-q', '-b', input.branch ?? BRANCH], { cwd: dir });
  // stock reads the branch with `git rev-parse --abbrev-ref HEAD`, which needs one commit
  spawnSync(
    'git',
    [
      '-c',
      'user.name=fx',
      '-c',
      'user.email=fx@example.test',
      'commit',
      '-q',
      '--allow-empty',
      '-m',
      'fx',
    ],
    { cwd: dir },
  );
  mkdirSync(path.join(dir, 'node_modules'), { recursive: true });
  symlinkSync(
    REPO_ROOT,
    path.join(dir, 'node_modules', 'rhachet-roles-bhrain'),
  );
  mkdirSync(path.join(dir, 'home'), { recursive: true });
  const route = path.join(dir, ROUTE);
  mkdirSync(path.join(route, '.route'), { recursive: true });
  for (const [name, content] of Object.entries(
    input.stones ?? { '1.alpha': 'do the alpha work\n' },
  ))
    writeFileSync(path.join(route, `${name}.stone`), content);
  for (const [name, content] of Object.entries(input.guards ?? {}))
    writeFileSync(path.join(route, `${name}.guard`), content);
  if (input.passage)
    writeFileSync(
      path.join(route, '.route', 'passage.jsonl'),
      input.passage.map((one) => JSON.stringify(one)).join('\n') + '\n',
    );
  const bound = input.bound ?? 'flag';
  if (bound === 'flag')
    writeFileSync(
      path.join(route, '.route', `.bind.${BRANCH_FLAT}.flag`),
      '',
    );
  if (bound === 'pin') {
    mkdirSync(path.join(dir, '.route', '.seats'), { recursive: true });
    writeFileSync(path.join(dir, '.route', '.seats', 's1.route'), `${ROUTE}\n`);
  }
  for (const [rel, content] of Object.entries(input.files ?? {})) {
    mkdirSync(path.dirname(path.join(dir, rel)), { recursive: true });
    writeFileSync(path.join(dir, rel), content);
  }
  return dir;
};

/**
 * .what = the env of a hook run: no seat, no serial, no key, no review mark, unless the case sets one
 */
export const asEnv = (
  dir: string,
  extra: Record<string, string> = {},
): NodeJS.ProcessEnv => {
  const {
    RHACHET_CLONE_SERIAL: _a,
    ROUTE_OWNER_SEAT: _b,
    ROUTEWORK_SEAT: _c,
    ROUTE_BIND_KEY: _d,
    RHACHET_REVIEW_SUBPROCESS: _e,
    BASH_ENV: _f,
    ENV: _g,
    CLAUDE_CONFIG_DIR: _h,
    ...env
  } = process.env;
  return { ...env, HOME: path.join(dir, 'home'), ...extra };
};

export type Run = {
  exitCode: number;
  stdout: string;
  stderr: string;
  wallMs: number;
};

export const run = (input: {
  argv: string[];
  dir: string;
  stdin?: string;
  env?: Record<string, string>;
}): Run => {
  const started = process.hrtime.bigint();
  const result = spawnSync('bash', input.argv, {
    cwd: input.dir,
    input: input.stdin ?? '',
    encoding: 'utf-8',
    env: asEnv(input.dir, input.env),
  });
  return {
    exitCode: result.status ?? -1,
    stdout: result.stdout ?? '',
    stderr: result.stderr ?? '',
    wallMs: Number(process.hrtime.bigint() - started) / 1e6,
  };
};

export const readOr = (file: string): string | null =>
  existsSync(file) ? readFileSync(file, 'utf-8') : null;

/**
 * .what = the files a drive hook leaves on disk
 */
export const asTally = (dir: string) => ({
  blockers: readOr(
    path.join(dir, ROUTE, '.route', '.drive.blockers.latest.json'),
  ),
  cache: readOr(path.join(dir, ROUTE, '.route', '.bouncer.cache.json')),
});

export const TALLY_FILE = (count: number, stone: string): string =>
  `{\n  "count": ${count},\n  "stone": ${JSON.stringify(stone)},\n  "brain": null\n}`;

export const percentile = (values: number[], p: number): number => {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.min(sorted.length - 1, Math.ceil(p * sorted.length) - 1)]!;
};

export const asPassage = (...pairs: Array<[string, string]>): Passage[] =>
  pairs.map(([stone, status]) => ({ stone, status }));

export const hasStrace =
  spawnSync('strace', ['-V'], { encoding: 'utf-8' }).status === 0;

/**
 * .what = process starts and forks of one call, read from the syscalls (strace -f)
 */
export const countOf = (input: {
  argv: string[];
  dir: string;
  stdin?: string;
  env?: Record<string, string>;
}): { starts: number; forks: number } => {
  const out = path.join(input.dir, 'strace.out');
  spawnSync(
    'strace',
    [
      '-f',
      '-qq',
      '-o',
      out,
      '-e',
      'trace=execve,vfork,fork,clone,clone3',
      'bash',
      ...input.argv,
    ],
    {
      cwd: input.dir,
      input: input.stdin ?? '',
      encoding: 'utf-8',
      env: asEnv(input.dir, input.env),
    },
  );
  let starts = -1; // the front's own bash
  let forks = 0;
  for (const line of readFileSync(out, 'utf-8').split('\n')) {
    if (/\bexecve\(.*\) = 0$/.test(line)) starts += 1;
    if (/\b(clone3?|vfork|fork)\(/.test(line)) forks += 1;
  }
  return { starts, forks };
};

/**
 * .what = a copy of a role's fronts beside a fake stock skill, to prove what a front hands over
 * .why = a front finds its stock skill beside itself, so a sandbox with a fake stock skill that
 *        echoes its args and stdin reads "the front delegated" with no node start, and a sandbox
 *        with no stock skill reads the malfunction
 * .note = the sandbox mirrors the installed tree: `<dir>/inits/claude.hooks/*` and `<dir>/skills/*`
 */
export const genSandbox = (input: {
  role: 'driver' | 'learner';
  skills?: Record<string, string>;
}): { hooksDir: string; skillsDir: string } => {
  const dir = realpathSync(mkdtempSync(path.join(tmpdir(), 'route-fast-box-')));
  const hooksDir = path.join(dir, 'inits', 'claude.hooks');
  const skillsDir = path.join(dir, 'skills');
  mkdirSync(hooksDir, { recursive: true });
  mkdirSync(skillsDir, { recursive: true });
  const from = input.role === 'driver' ? HOOKS_DIR : LEARNER_HOOKS_DIR;
  const names =
    input.role === 'driver'
      ? [
          'claude.hooks.operations.sh',
          'route.bind.read.sh',
          'route.drive.nudge.fast.sh',
          'route.mutate.guard.fast.sh',
          'route.foreground.guard.fast.sh',
          'route.bounce.fast.sh',
        ]
      : ['memory.guard.fast.sh'];
  for (const name of names)
    copyFileSync(path.join(from, name), path.join(hooksDir, name));
  for (const [name, body] of Object.entries(input.skills ?? {}))
    writeFileSync(
      path.join(skillsDir, `${name}.sh`),
      `#!/usr/bin/env bash\n${body}\n`,
    );
  return { hooksDir, skillsDir };
};

/**
 * .what = a fake stock skill body: names itself, echoes its args, then its stdin
 */
export const FAKE_STOCK = 'echo "STOCK-CALLED $*"; cat';
