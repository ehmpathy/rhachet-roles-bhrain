import { genTempDir, given, then, when } from 'test-fns';

import * as fs from 'node:fs/promises';
import * as path from 'node:path';
import { getOneInstinctDaemonHomeFound } from './getOneInstinctDaemonHomeFound';

describe('getOneInstinctDaemonHomeFound', () => {
  given('[case1] the daemon code file is on disk', () => {
    when('[t0] the home is read', () => {
      then('it is found', () => {
        expect(getOneInstinctDaemonHomeFound({ codeFile: __filename })).toBe(
          true,
        );
      });
    });
  });

  given('[case2] the daemon code file was removed with its worktree', () => {
    when('[t0] the home is read', () => {
      then('it is lost', async () => {
        const dir = genTempDir({ slug: 'instinct-daemon-home' });
        const codeFile = path.join(dir, 'runInstinctDaemon.js');
        await fs.writeFile(codeFile, '');
        await fs.rm(dir, { recursive: true, force: true });
        expect(getOneInstinctDaemonHomeFound({ codeFile })).toBe(false);
      });
    });
  });
});
