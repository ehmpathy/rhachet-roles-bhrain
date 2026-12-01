import { readdirSync, statSync } from 'fs';
import { join } from 'path';
import { given, then, when } from 'test-fns';

/**
 * .what = integration cases that prove the subconscious role's skills ship on disk, each executable
 * .why = a skill absent from disk, or one with no executable bit, fails at the seat with no
 *        compile error to catch it; only a read of the role dir proves it ships. the dir is read
 *        whole, so an added or removed skill shows as a diff
 */
describe('getSubconsciousRole', () => {
  given('[case1] the subconscious role dir on disk', () => {
    when('[t0] its skills are inspected', () => {
      const dir = join(__dirname, 'skills');

      then('it ships the instinct skill, its meter, and its daemon', () => {
        expect(readdirSync(dir).sort()).toEqual([
          'instinct._.cost.sh',
          'instinct._.daemon.sh',
          'instinct.sh',
        ]);
      });

      then('each skill carries its executable bit', () => {
        readdirSync(dir).forEach((name) => {
          expect(statSync(join(dir, name)).mode & 0o111).not.toEqual(0);
        });
      });
    });
  });
});
