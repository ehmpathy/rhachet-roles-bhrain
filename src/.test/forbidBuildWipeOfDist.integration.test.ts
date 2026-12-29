import { execSync } from 'node:child_process';
import {
  existsSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
} from 'node:fs';
import { join } from 'node:path';
import { genTempDir, given, then, useThen, when } from 'test-fns';

/**
 * .what = clamp: `npm run build` stages into dist.next/, then swaps it into dist/
 * .why = this repo links its own roles from dist/, so a build that clears dist/ first
 *        leaves every hook unresolvable and fails each tool call closed for the whole
 *        compile (hazard.a-build-wipes-role-links-and-fails-every-hook-closed)
 */

const repoRoot = join(__dirname, '..', '..');
const scripts: Record<string, string> = JSON.parse(
  readFileSync(join(repoRoot, 'package.json'), 'utf8'),
).scripts;

// the steps that run before the swap, in the order `npm run build` runs them
const STEPS_BEFORE_SWAP = [
  'build:clean:tsc',
  'build:compile:tsc',
  'build:complete:dist',
];

// a reference to dist itself, not to dist.next or dist.prev
const REF_TO_DIST = /\bdist(?![.\w-])/;

describe('forbidBuildWipeOfDist', () => {
  given('[case1] the build scripts of this repo', () => {
    when('[t0] each step before the swap is read', () => {
      then('no step names dist/ itself', () => {
        const stepsThatTouchDist = STEPS_BEFORE_SWAP.filter((step) =>
          REF_TO_DIST.test(scripts[step] ?? ''),
        );
        expect(stepsThatTouchDist).toEqual([]);
      });

      then('each step targets dist.next/', () => {
        for (const step of STEPS_BEFORE_SWAP)
          expect(scripts[step]).toContain('dist.next');
      });
    });

    when('[t1] build:complete is read', () => {
      then('it swaps after the asset copy and before the introspect', () => {
        expect(scripts['build:complete']).toEqual(
          'npm run build:complete:dist && npm run build:complete:swap && npm run build:complete:repo',
        );
      });
    });
  });

  given('[case2] a tree with a prior build in dist/', () => {
    const tree = useThen('the staged build runs in the tree', async () => {
      // stage a tree with the repo's own scripts and a prior build
      const dir = genTempDir({ slug: 'build-swap' });
      writeFileSync(
        join(dir, 'package.json'),
        JSON.stringify({
          name: 'build-swap-fixture',
          private: true,
          scripts: {
            'build:clean:tsc': scripts['build:clean:tsc'],
            'build:complete:dist': scripts['build:complete:dist'],
            'build:complete:swap': scripts['build:complete:swap'],
          },
        }),
      );
      mkdirSync(join(dir, 'dist'), { recursive: true });
      writeFileSync(join(dir, 'dist', 'prior.build.md'), 'prior');
      mkdirSync(join(dir, 'src', 'domain.roles', 'driver', 'briefs'), {
        recursive: true,
      });
      writeFileSync(
        join(dir, 'src', 'domain.roles', 'driver', 'briefs', 'next.md'),
        'next',
      );

      // run the steps before the swap, then observe dist/ mid-build
      const run = (step: string) =>
        execSync(`npm run --silent ${step}`, { cwd: dir, stdio: 'pipe' });
      run('build:clean:tsc');
      run('build:complete:dist');
      const priorMidBuild = existsSync(join(dir, 'dist', 'prior.build.md'));

      // swap the stage in
      run('build:complete:swap');
      return { dir, priorMidBuild };
    });

    then('dist/ still holds the prior build before the swap', () => {
      expect(tree.priorMidBuild).toEqual(true);
    });

    then('dist/ holds the next build after the swap', () => {
      expect(
        readFileSync(
          join(tree.dir, 'dist', 'domain.roles', 'driver', 'briefs', 'next.md'),
          'utf8',
        ),
      ).toEqual('next');
      expect(existsSync(join(tree.dir, 'dist', 'prior.build.md'))).toEqual(
        false,
      );
    });

    then('no stage or aside dir is left behind', () => {
      expect(existsSync(join(tree.dir, 'dist.next'))).toEqual(false);
      expect(existsSync(join(tree.dir, 'dist.prev'))).toEqual(false);
    });
  });
});
