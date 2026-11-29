import { MalfunctionError } from 'helpful-errors';
import {
  genTempDir,
  getError,
  given,
  then,
  useBeforeAll,
  when,
} from 'test-fns';

import { readFileSync } from 'node:fs';
import * as fs from 'node:fs/promises';
import * as path from 'node:path';
import { getOneBhrainVersion } from './getOneBhrainVersion';

describe('getOneBhrainVersion', () => {
  given('[case1] this module, inside the bhrain package', () => {
    when('[t0] the version is read from the module dir', () => {
      then('it equals the version the repo package.json declares', () => {
        const declared = JSON.parse(
          readFileSync(
            path.join(__dirname, '..', '..', '..', '..', 'package.json'),
            'utf-8',
          ),
        ).version;
        expect(getOneBhrainVersion({ from: __dirname })).toEqual(declared);
      });
    });
  });

  given('[case2] a dir with no bhrain package.json within the walk', () => {
    const scene = useBeforeAll(async () => {
      // the temp dir sits inside this repo, so the start is nested past the walk's 8 levels
      const root = genTempDir({ slug: 'bhrain-version-absent' });
      const dir = path.join(root, 'a', 'b', 'c', 'd', 'e', 'f', 'g', 'h');
      await fs.mkdir(dir, { recursive: true });
      await fs.writeFile(
        path.join(dir, 'package.json'),
        JSON.stringify({ name: 'some-other-pkg', version: '9.9.9' }),
      );
      return { dir };
    });

    when('[t0] the version is read', () => {
      then('it fails loud: the bhrain package.json was not found', async () => {
        const error = await getError(async () =>
          getOneBhrainVersion({ from: scene.dir }),
        );
        expect(error).toBeInstanceOf(MalfunctionError);
        expect(error.message).toContain('was not found');
      });
    });
  });

  given('[case3] a bhrain package.json that holds no version', () => {
    const scene = useBeforeAll(async () => {
      const dir = genTempDir({ slug: 'bhrain-version-none' });
      await fs.writeFile(
        path.join(dir, 'package.json'),
        JSON.stringify({ name: 'rhachet-roles-bhrain' }),
      );
      return { dir };
    });

    when('[t0] the version is read', () => {
      then('it fails loud: the package.json holds no version', async () => {
        const error = await getError(async () =>
          getOneBhrainVersion({ from: scene.dir }),
        );
        expect(error).toBeInstanceOf(MalfunctionError);
        expect(error.message).toContain('holds no version');
      });
    });
  });
});
