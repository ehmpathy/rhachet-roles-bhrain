import { mkdir, mkdtemp, writeFile } from 'fs/promises';
import { MalfunctionError } from 'helpful-errors';
import { tmpdir } from 'os';
import { dirname, join } from 'path';
import { getError, given, then, useThen, when } from 'test-fns';

import { asStopHoldStatePath, getStopHoldState } from './getStopHoldState';
import { setStopHoldState } from './setStopHoldState';

const asRepoRoot = () => mkdtemp(join(tmpdir(), 'achiever-holds-'));

describe('stop hold state', () => {
  given('[case1] a repo with no state file', () => {
    when('[t0] the holds are read', () => {
      const holds = useThen('read', async () =>
        getStopHoldState({ repoRoot: await asRepoRoot() }),
      );

      then('it reads zero holds', () => {
        expect(holds).toEqual({ holds: 0 });
      });
    });
  });

  given('[case2] a repo where a count was set twice', () => {
    when('[t0] the holds are read', () => {
      const holds = useThen('set, set, read', async () => {
        const repoRoot = await asRepoRoot();
        await setStopHoldState({ repoRoot, holds: 1 });
        await setStopHoldState({ repoRoot, holds: 2 });
        return getStopHoldState({ repoRoot });
      });

      then('the set count persists across reads', () => {
        expect(holds).toEqual({ holds: 2 });
      });
    });
  });

  given('[case3] a state file that holds no count', () => {
    when('[t0] the holds are read', () => {
      const scene = useThen('write a bad file, read', async () => {
        const repoRoot = await asRepoRoot();
        const path = asStopHoldStatePath({ repoRoot });
        await mkdir(dirname(path), { recursive: true });
        await writeFile(path, JSON.stringify({ holds: 'two' }));
        const error = await getError(getStopHoldState({ repoRoot }));
        return { path, error };
      });

      then('it halts with the path, never reads as zero', () => {
        expect(scene.error).toBeInstanceOf(MalfunctionError);
        expect((scene.error as MalfunctionError).message).toContain(scene.path);
      });
    });
  });

  given('[case4] a count that was set, then reset', () => {
    when('[t0] the holds are read', () => {
      const holds = useThen('set 2, set 0, read', async () => {
        const repoRoot = await asRepoRoot();
        await setStopHoldState({ repoRoot, holds: 2 });
        await setStopHoldState({ repoRoot, holds: 0 });
        return getStopHoldState({ repoRoot });
      });

      then('a reset to zero reads as zero', () => {
        expect(holds).toEqual({ holds: 0 });
      });
    });
  });
});
