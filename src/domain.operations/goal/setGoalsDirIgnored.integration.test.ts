import { execSync } from 'child_process';
import * as fs from 'fs/promises';
import * as os from 'os';
import * as path from 'path';
import { given, then, when } from 'test-fns';

import { setAsk } from './setAsk';
import { setGoalsDirIgnored } from './setGoalsDirIgnored';

describe('setGoalsDirIgnored.integration', () => {
  given('[case1] a git repo with no ignore rule for the goals dir', () => {
    const repoDir = path.join(
      os.tmpdir(),
      `test-setGoalsDirIgnored-git-${Date.now()}`,
    );
    const scopeDir = path.join(repoDir, '.behavior', 'v0.demo', '.goals');

    beforeEach(async () => {
      await fs.mkdir(repoDir, { recursive: true });
      execSync('git init --quiet', { cwd: repoDir });
    });
    afterEach(async () => {
      await fs.rm(repoDir, { recursive: true, force: true });
    });

    when('[t0] an ask, a goal, and a status flag land in the dir', () => {
      then(
        'git shows none of them, nor the rule itself, as untracked',
        async () => {
          await setAsk({ content: 'a raw human prompt', scopeDir });
          await fs.writeFile(
            path.join(scopeDir, '0000000.fix.goal.yaml'),
            'slug: fix\n',
          );
          await fs.writeFile(
            path.join(scopeDir, '0000000.fix.status=enqueued.flag'),
            '',
          );

          // git itself names each file as ignored
          const ignored = execSync(
            'git check-ignore .behavior/v0.demo/.goals/asks.inventory.jsonl .behavior/v0.demo/.goals/0000000.fix.goal.yaml',
            { cwd: repoDir, encoding: 'utf-8' },
          );
          expect(ignored).toContain('asks.inventory.jsonl');
          expect(ignored).toContain('0000000.fix.goal.yaml');

          // the untracked list holds no file of the goals dir
          const untracked = execSync(
            'git ls-files --others --exclude-standard',
            {
              cwd: repoDir,
              encoding: 'utf-8',
            },
          );
          expect(untracked).not.toContain('.goals/');
        },
      );
    });
  });

  given('[case2] a goals root with nested branch dirs', () => {
    const repoDir = path.join(
      os.tmpdir(),
      `test-setGoalsDirIgnored-nested-${Date.now()}`,
    );

    beforeEach(async () => {
      await fs.mkdir(repoDir, { recursive: true });
      execSync('git init --quiet', { cwd: repoDir });
    });
    afterEach(async () => {
      await fs.rm(repoDir, { recursive: true, force: true });
    });

    when(
      '[t0] the rule sits at the root and a goal lands two dirs down',
      () => {
        then('git ignores the nested goal', async () => {
          await setGoalsDirIgnored({ scopeDir: path.join(repoDir, '.goals') });
          const nested = path.join(repoDir, '.goals', 'beav.feat-x');
          await fs.mkdir(nested, { recursive: true });
          await fs.writeFile(
            path.join(nested, '0000000.fix.goal.yaml'),
            'slug: fix\n',
          );

          const untracked = execSync(
            'git ls-files --others --exclude-standard',
            {
              cwd: repoDir,
              encoding: 'utf-8',
            },
          );
          expect(untracked).not.toContain('.goals/');
        });
      },
    );
  });

  given('[case3] a goals dir with no .gitignore', () => {
    const scopeDir = path.join(
      os.tmpdir(),
      `test-setGoalsDirIgnored-fresh-${Date.now()}`,
    );
    afterEach(async () => {
      await fs.rm(scopeDir, { recursive: true, force: true });
    });

    when('[t0] it runs twice', () => {
      then('the .gitignore holds the whole-dir rule exactly once', async () => {
        await setGoalsDirIgnored({ scopeDir });
        await setGoalsDirIgnored({ scopeDir });
        const content = await fs.readFile(
          path.join(scopeDir, '.gitignore'),
          'utf-8',
        );
        expect(content).toEqual('*\n');
      });
    });
  });

  given('[case4] a goals dir with a .gitignore that lacks the rule', () => {
    const scopeDir = path.join(
      os.tmpdir(),
      `test-setGoalsDirIgnored-extant-${Date.now()}`,
    );
    beforeEach(async () => {
      await fs.mkdir(scopeDir, { recursive: true });
      await fs.writeFile(
        path.join(scopeDir, '.gitignore'),
        'asks.inventory.jsonl',
      );
    });
    afterEach(async () => {
      await fs.rm(scopeDir, { recursive: true, force: true });
    });

    when('[t0] it runs', () => {
      then(
        'the extant rule stays and the whole-dir rule lands on its own line',
        async () => {
          await setGoalsDirIgnored({ scopeDir });
          const content = await fs.readFile(
            path.join(scopeDir, '.gitignore'),
            'utf-8',
          );
          expect(content).toEqual('asks.inventory.jsonl\n*\n');
        },
      );
    });
  });
});
