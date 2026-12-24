import { execSync } from 'child_process';
import { genTempDir, given, then, useBeforeAll, when } from 'test-fns';

import { getAllHumanNamesOfGit } from './getAllHumanNamesOfGit';

describe('getAllHumanNamesOfGit', () => {
  given('[case1] a repo whose git identity holds a two part name', () => {
    const scene = useBeforeAll(async () => {
      const repo = genTempDir({ slug: 'human-names-set', git: true });
      execSync('git config user.name "Jamie Rivera"', { cwd: repo });
      return { repo };
    });

    when('[t0] the names are read', () => {
      then('the whole name, the joined form, and each long part return', () => {
        expect(getAllHumanNamesOfGit({ cwd: scene.repo })).toEqual([
          'Jamie Rivera',
          'JamieRivera',
          'Jamie',
          'Rivera',
        ]);
      });
    });
  });

  given('[case2] a repo whose git identity holds a short part', () => {
    const scene = useBeforeAll(async () => {
      const repo = genTempDir({ slug: 'human-names-short', git: true });
      execSync('git config user.name "Al Rivera"', { cwd: repo });
      return { repo };
    });

    when('[t0] the names are read', () => {
      then('a part under 4 chars is left out', () => {
        expect(getAllHumanNamesOfGit({ cwd: scene.repo })).toEqual([
          'Al Rivera',
          'AlRivera',
          'Rivera',
        ]);
      });
    });
  });

  given('[case3] a repo whose git identity holds a blank name', () => {
    // .note = a repo-level blank wins over any host-level name, so the case reads the same on every machine
    const scene = useBeforeAll(async () => {
      const repo = genTempDir({ slug: 'human-names-blank', git: true });
      execSync('git config user.name ""', { cwd: repo });
      return { repo };
    });

    when('[t0] the names are read', () => {
      then('none return', () => {
        expect(getAllHumanNamesOfGit({ cwd: scene.repo })).toEqual([]);
      });
    });
  });
});
