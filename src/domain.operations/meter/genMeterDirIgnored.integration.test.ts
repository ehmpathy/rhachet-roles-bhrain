import { given, then, when } from 'test-fns';

import { promises as fs } from 'node:fs';
import * as os from 'node:os';
import * as path from 'node:path';
import { genMeterDirIgnored } from './genMeterDirIgnored';

const genRepoRoot = async (): Promise<string> =>
  fs.mkdtemp(path.join(os.tmpdir(), 'genMeterDirIgnored-'));

describe('genMeterDirIgnored', () => {
  given('[case1] a repo with no .meter dir', () => {
    when('[t0] the ignore is findserted', () => {
      then('it writes `*`, and a second call keeps it', async () => {
        const repoRoot = await genRepoRoot();
        const first = await genMeterDirIgnored({ repoRoot });
        expect(first).toEqual({
          pathShown: '.meter/.gitignore',
          created: true,
        });
        const second = await genMeterDirIgnored({ repoRoot });
        expect(second.created).toEqual(false);
        const text = await fs.readFile(
          path.join(repoRoot, '.meter/.gitignore'),
          'utf8',
        );
        expect(text).toEqual('*\n');
      });
    });
  });

  given('[case2] a repo whose .meter ignore a human wrote', () => {
    when('[t0] the ignore is findserted', () => {
      then('the human lines are kept as is', async () => {
        const repoRoot = await genRepoRoot();
        await fs.mkdir(path.join(repoRoot, '.meter'), { recursive: true });
        await fs.writeFile(
          path.join(repoRoot, '.meter/.gitignore'),
          '*.json\n',
        );
        const result = await genMeterDirIgnored({ repoRoot });
        expect(result.created).toEqual(false);
        const text = await fs.readFile(
          path.join(repoRoot, '.meter/.gitignore'),
          'utf8',
        );
        expect(text).toEqual('*.json\n');
      });
    });
  });
});
