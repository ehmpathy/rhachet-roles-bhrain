import { genTempDir, given, then, when } from 'test-fns';

import * as fs from 'node:fs/promises';
import * as path from 'node:path';
import { getOneFileSizeOrNull } from './getOneFileSizeOrNull';

describe('getOneFileSizeOrNull', () => {
  given('[case1] a file of 5 bytes', () => {
    when('[t0] its size is read', () => {
      then('it reads 5', async () => {
        const dir = genTempDir({ slug: 'file-size-case1' });
        const file = path.join(dir, 'five.txt');
        await fs.writeFile(file, 'abcde');
        expect(await getOneFileSizeOrNull({ path: file })).toEqual(5);
      });
    });
  });

  given('[case2] a path with no file', () => {
    when('[t0] its size is read', () => {
      then('it reads null', async () => {
        const dir = genTempDir({ slug: 'file-size-case2' });
        expect(
          await getOneFileSizeOrNull({ path: path.join(dir, 'absent.txt') }),
        ).toEqual(null);
      });
    });
  });
});
