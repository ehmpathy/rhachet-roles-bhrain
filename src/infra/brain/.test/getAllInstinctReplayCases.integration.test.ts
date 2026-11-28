import { readdirSync } from 'node:fs';
import { given, then, when } from 'test-fns';

import {
  getAllInstinctReplayCases,
  getAllInstinctSampleJudgments,
  INSTINCT_REPLAY_DIR,
} from './getAllInstinctReplayCases';

const BASES = ['states-basis', 'no-stated-basis', 'wrong-kind'];
const LABELS = ['backed', 'unbacked', 'wrong-basis'];

/**
 * .what = integration cases that prove the replay set on disk loads whole and well formed
 * .why = the loader reads the replay dir; a stray file, a partial case, or a label outside the
 *        closed sets would skew every flag-rate figure the replay reports
 */
describe('getAllInstinctReplayCases', () => {
  given('[case1] the replay dir on disk', () => {
    const cases = getAllInstinctReplayCases();

    when('[t0] its files are listed', () => {
      then('every case is a whole triple: no file stands alone', () => {
        const names = readdirSync(INSTINCT_REPLAY_DIR);
        expect(names).toHaveLength(cases.length * 3);
        expect(cases).toHaveLength(26);
      });
    });

    when('[t1] each case is read', () => {
      then('it holds a reply, its turn, and labels in the closed sets', () => {
        for (const each of cases) {
          expect(each.reply.length).toBeGreaterThan(0);
          expect(Array.isArray(each.turnReads)).toEqual(true);
          expect(typeof each.turnToolCount).toEqual('number');
          for (const claim of each.claims) {
            expect(BASES).toContain(claim.basis);
            expect(LABELS).toContain(claim.label);
            expect(claim.match.length).toBeGreaterThan(0);
          }
        }
      });
    });

    when('[t2] the sample judgments are read', () => {
      then('each names a case that exists, in a closed basis', () => {
        const ids = new Set(cases.map((each) => each.id));
        for (const [key, basis] of Object.entries(
          getAllInstinctSampleJudgments(),
        )) {
          const id = key.split('|')[1];
          expect(ids.has(id ?? '')).toEqual(true);
          expect(BASES).toContain(basis);
        }
      });
    });
  });
});
