import { genTempDir, given, then, when } from 'test-fns';

import * as fs from 'node:fs/promises';
import * as path from 'node:path';
import { getAllNamesOfDirOrEmpty } from './getAllNamesOfDirOrEmpty';

describe('getAllNamesOfDirOrEmpty', () => {
  given('[case1] a dir that holds two files', () => {
    when('[t0] its names are read', () => {
      then('both names are returned', async () => {
        const dir = genTempDir({ slug: 'names-of-dir' });
        await fs.writeFile(path.join(dir, 'a.md'), 'a');
        await fs.writeFile(path.join(dir, 'b.md'), 'b');
        const names = await getAllNamesOfDirOrEmpty({ dir });
        expect([...names].sort()).toEqual(['a.md', 'b.md']);
      });
    });
  });

  given('[case2] a dir that is not there', () => {
    when('[t0] its names are read', () => {
      then('the read is empty, never a fault', async () => {
        const dir = path.join(genTempDir({ slug: 'names-absent' }), 'absent');
        expect(await getAllNamesOfDirOrEmpty({ dir })).toEqual([]);
      });
    });
  });

  given('[case3] a path whose parent is a file', () => {
    when('[t0] its names are read', () => {
      then('the read is empty, since ENOTDIR is an absence too', async () => {
        const file = path.join(genTempDir({ slug: 'names-file' }), 'f');
        await fs.writeFile(file, 'x');
        const dir = path.join(file, 'child');
        expect(await getAllNamesOfDirOrEmpty({ dir })).toEqual([]);
      });
    });
  });

  given('[case4] a dir the reader may not list', () => {
    when('[t0] its names are read', () => {
      then('the denial rethrows, never an empty read', async () => {
        const dir = path.join(genTempDir({ slug: 'names-denied' }), 'locked');
        await fs.mkdir(dir);
        await fs.chmod(dir, 0o000);
        const error = await getAllNamesOfDirOrEmpty({ dir }).catch(
          (caught: unknown) => caught,
        );
        await fs.chmod(dir, 0o700);
        expect(error).toMatchObject({ code: 'EACCES' });
      });
    });
  });
});
