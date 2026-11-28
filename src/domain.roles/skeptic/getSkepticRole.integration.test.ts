import { existsSync, readdirSync, statSync } from 'fs';
import { join } from 'path';
import { given, then, when } from 'test-fns';

/**
 * .what = integration cases that prove the skeptic role dir ships its two skills and its briefs
 * .why = a skill absent from disk, or one with no executable bit, fails at the seat with no
 *        compile error to catch it; only a read of the role dir proves it ships
 */
describe('getSkepticRole', () => {
  given('[case1] the skeptic role dir on disk', () => {
    when('[t0] its skills dir is listed', () => {
      then('it holds exactly its two skills, each executable', () => {
        const dir = join(__dirname, 'skills');
        const skills = readdirSync(dir).sort();
        expect(skills).toEqual(['instinct.of.sh', 'skepticism.record.sh']);
        skills.forEach((skill) =>
          expect(statSync(join(dir, skill)).mode & 0o111).not.toEqual(0),
        );
      });
    });

    when('[t1] its briefs dir is checked', () => {
      then('it holds a briefs dir', () => {
        expect(existsSync(join(__dirname, 'briefs'))).toEqual(true);
      });
    });
  });
});
