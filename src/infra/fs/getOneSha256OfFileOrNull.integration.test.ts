import { genTempDir, getError, given, then, when } from 'test-fns';

import { createHash } from 'node:crypto';
import * as fs from 'node:fs/promises';
import * as path from 'node:path';
import { getOneSha256OfFileOrNull } from './getOneSha256OfFileOrNull';

describe('getOneSha256OfFileOrNull', () => {
  given('[case1] a file with bytes', () => {
    when('[t0] its hash is read', () => {
      then('it reads the sha256 hex of the bytes', async () => {
        const dir = genTempDir({ slug: 'sha256-case1' });
        const file = path.join(dir, 'a.txt');
        await fs.writeFile(file, 'hello');
        const expected = createHash('sha256').update('hello').digest('hex');
        expect(await getOneSha256OfFileOrNull({ path: file })).toEqual(
          expected,
        );
      });
    });
  });

  given('[case2] a path with no file', () => {
    when('[t0] its hash is read', () => {
      then('it reads null', async () => {
        const dir = genTempDir({ slug: 'sha256-case2' });
        expect(
          await getOneSha256OfFileOrNull({ path: path.join(dir, 'absent') }),
        ).toEqual(null);
      });
    });
  });

  given('[case3] a path that is a directory', () => {
    when('[t0] its hash is read', () => {
      then('it rethrows the non-ENOENT fault', async () => {
        const dir = genTempDir({ slug: 'sha256-case3' });
        const error = await getError(getOneSha256OfFileOrNull({ path: dir }));
        expect((error as NodeJS.ErrnoException).code).toEqual('EISDIR');
      });
    });
  });
});
