import { genTempDir, given, then, useBeforeAll, when } from 'test-fns';

import * as fs from 'node:fs';
import * as path from 'node:path';
import { enumFilesFromGlob } from './enumFilesFromGlob';

describe('enumFilesFromGlob', () => {
  given('[case1] a tree with a real dir and a link to a dir outside it', () => {
    const scene = useBeforeAll(async () => {
      const root = genTempDir({ slug: 'enum-glob-root' });
      const outside = genTempDir({ slug: 'enum-glob-outside' });
      fs.mkdirSync(path.join(root, 'real'));
      fs.writeFileSync(path.join(root, 'real', 'a.md'), 'a');
      fs.writeFileSync(path.join(outside, 'b.md'), 'b');
      fs.symlinkSync(outside, path.join(root, 'linked'));
      return { root };
    });

    when('[t0] a `**` walk runs with the default', () => {
      const found = useBeforeAll(async () => ({
        files: await enumFilesFromGlob({ glob: '**/*.md', cwd: scene.root }),
      }));

      then('it descends the link: both files are found', () => {
        expect(
          found.files.map((file) => path.relative(scene.root, file)).sort(),
        ).toEqual(['linked/b.md', 'real/a.md']);
      });
    });

    when('[t1] a `**` walk runs with isLinkFollowed false', () => {
      const found = useBeforeAll(async () => ({
        files: await enumFilesFromGlob({
          glob: '**/*.md',
          cwd: scene.root,
          isLinkFollowed: false,
        }),
      }));

      then(
        'it walks real dirs only: the file behind the link is not found',
        () => {
          expect(
            found.files.map((file) => path.relative(scene.root, file)),
          ).toEqual(['real/a.md']);
        },
      );
    });
  });
});
