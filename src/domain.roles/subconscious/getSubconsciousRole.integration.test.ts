import { existsSync, statSync } from 'fs';
import { join } from 'path';
import { given, then, when } from 'test-fns';

/**
 * .what = integration cases that prove the subconscious role's skills ship on disk, each executable
 * .why = a skill absent from disk, or one with no executable bit, fails at the seat with no
 *        compile error to catch it; only a read of the role dir proves it ships
 */
describe('getSubconsciousRole', () => {
  given('[case1] the subconscious role dir on disk', () => {
    when('[t0] its skills are inspected', () => {
      then('it ships the instinct skill and its meter, each executable', () => {
        ['instinct.sh', 'instinct._.cost.sh'].forEach((name) => {
          const skill = join(__dirname, 'skills', name);
          expect(existsSync(skill)).toEqual(true);
          expect(statSync(skill).mode & 0o111).not.toEqual(0);
        });
      });
    });
  });
});
