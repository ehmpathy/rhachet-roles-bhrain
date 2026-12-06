import { given, then, when } from 'test-fns';

import { asBrowserCdpPort } from './asBrowserCdpPort';
import {
  getAllProbeSessionNames,
  PROBE_QUESTIONS_PER_ROUND_MAX,
} from './getAllProbeSessionNames';
import { getOneProbeSessionPrefix } from './getOneProbeSessionPrefix';

const TREE = '/home/human/git/acme/svc-queue';

const RESEARCH_DIR_NAMES = [
  'v2026_10_12.sqs-retry',
  'v2026_10_13.sqs-retry',
  'v2026_10_12.vendor-compare',
  'v2026_01_01.a',
  'v2026_12_31.dense-vendor-compare-across-three-regions',
];

describe('getOneProbeSessionPrefix', () => {
  given('[case1] a set of research dir names', () => {
    when('[t0] a prefix is drawn for each', () => {
      const prefixes = RESEARCH_DIR_NAMES.map((researchDirName) =>
        getOneProbeSessionPrefix({ researchDirName, tree: TREE }),
      );

      then('every name the route may open holds its own port', () => {
        for (const prefix of prefixes) {
          const ports = getAllProbeSessionNames({ prefix }).map((session) =>
            asBrowserCdpPort({ session, tree: TREE }),
          );
          expect(new Set(ports).size).toEqual(ports.length);
        }
      });

      then('each prefix starts with its full dir name, date included', () => {
        prefixes.forEach((prefix, index) =>
          expect(prefix.startsWith(RESEARCH_DIR_NAMES[index]!)).toBe(true),
        );
      });

      then('two days of one research name never share a prefix', () => {
        expect(prefixes[0]).not.toEqual(prefixes[1]);
      });

      then(
        'a salted prefix joins with `_`, which no research name may hold',
        () => {
          for (const prefix of prefixes) {
            const tail = prefix.slice(prefix.indexOf('.') + 1);
            expect(tail).toMatch(/^[a-z0-9-]+(_s\d+)?$/);
          }
          expect(prefixes.some((prefix) => /_s\d+$/.test(prefix))).toBe(true); // a salt was drawn
        },
      );
    });

    when('[t1] the same name is drawn twice', () => {
      then('the prefix is the same, so a re-init stamps the same names', () => {
        expect(
          getOneProbeSessionPrefix({
            researchDirName: RESEARCH_DIR_NAMES[0]!,
            tree: TREE,
          }),
        ).toEqual(
          getOneProbeSessionPrefix({
            researchDirName: RESEARCH_DIR_NAMES[0]!,
            tree: TREE,
          }),
        );
      });
    });
  });

  given('[case2] the names a route may open', () => {
    when('[t0] they are enumerated', () => {
      const names = getAllProbeSessionNames({ prefix: 'p' });

      then('they hold the aim and each question of both rounds', () => {
        expect(names).toHaveLength(1 + 2 * PROBE_QUESTIONS_PER_ROUND_MAX);
        expect(names).toContain('p-aim');
        expect(names).toContain('p-v1-q1');
        expect(names).toContain(`p-v2-q${PROBE_QUESTIONS_PER_ROUND_MAX}`);
      });
    });
  });
});
