import { genTempDir, given, then, useBeforeAll, when } from 'test-fns';

import { spawnSync } from 'node:child_process';
import * as fs from 'node:fs';
import * as path from 'node:path';

/**
 * .what = clamp the opt-in guard of the skeptic's Stop hook shell
 * .why = the role declares the hook, so every seat that holds the skeptic runs it at each stop
 *        (fulcrum F063); the shell must exit 0 before node starts until a repo enables an
 *        instinct, or each stop of every seat pays a node boot. drop the guard and t0 turns
 *        red, since the stub node would be reached
 */
const SHELL: string = path.join(__dirname, 'skills', 'instinct.of.sh');

describe('instinct.of.guard.integration', () => {
  given(
    '[case1] the skeptic hook shell, before and after a repo opts in',
    () => {
      const scene = useBeforeAll(async () => {
        const repo = genTempDir({ slug: 'instinct-guard', git: true });
        const stubDir = genTempDir({ slug: 'instinct-guard-bin' });
        fs.writeFileSync(
          path.join(stubDir, 'node'),
          '#!/usr/bin/env bash\necho "node reached"\n',
          { mode: 0o755 },
        );
        return { repo, stubDir };
      });

      const runShell = (input: { args: string[] }) => {
        const result = spawnSync('/bin/bash', [SHELL, ...input.args], {
          cwd: scene.repo,
          encoding: 'utf-8',
          env: { ...process.env, PATH: `${scene.stubDir}:${process.env.PATH}` },
        });
        return {
          stdout: result.stdout,
          stderr: result.stderr,
          exitCode: result.status,
        };
      };
      const HOOK_ARGS = [
        '--repo',
        'bhrain',
        '--role',
        'skeptic',
        '--skill',
        'instinct.of',
        '--when',
        'hook.onStop',
      ];

      when('[t0] the hook runs with no state file', () => {
        const out = useBeforeAll(async () => runShell({ args: HOOK_ARGS }));

        then('it exits 0, silent, before node starts', () => {
          expect(out).toEqual({ stdout: '', stderr: '', exitCode: 0 });
        });
      });

      when('[t0b] the hook runs in the equals form, with no state file', () => {
        const out = useBeforeAll(async () =>
          runShell({
            args: [
              ...HOOK_ARGS.filter(
                (arg) => arg !== '--when' && arg !== 'hook.onStop',
              ),
              '--when=hook.onStop',
            ],
          }),
        );

        then('it exits 0, silent, before node starts', () => {
          expect(out).toEqual({ stdout: '', stderr: '', exitCode: 0 });
        });
      });

      when('[t1] the state file is present', () => {
        const out = useBeforeAll(async () => {
          fs.mkdirSync(path.join(scene.repo, '.meter'), { recursive: true });
          fs.writeFileSync(
            path.join(scene.repo, '.meter', 'instinct.of.json'),
            '{}\n',
          );
          return runShell({ args: HOOK_ARGS });
        });

        then('the guard passes through to node', () => {
          expect(out.exitCode).toEqual(0);
          expect(out.stdout).toEqual('node reached\n');
        });
      });

      when('[t2] a verb runs by hand, with no state file', () => {
        // the guard reads only the hook face: get, set, and del run whatever the state
        const out = useBeforeAll(async () => {
          fs.rmSync(path.join(scene.repo, '.meter', 'instinct.of.json'), {
            force: true,
          });
          return runShell({ args: ['--role', 'skeptic', 'get'] });
        });

        then('it reaches node', () => {
          expect(out.exitCode).toEqual(0);
          expect(out.stdout).toEqual('node reached\n');
        });
      });
    },
  );
});
