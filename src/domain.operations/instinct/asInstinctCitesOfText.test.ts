import { given, then, when } from 'test-fns';

import { asInstinctCitesOfText } from './asInstinctCitesOfText';

const CWD = '/repo';
const RECORD =
  '/repo/.behavior/v1.x/.skepticism/inventory.of=skepticism.case=s001-cache-read.md';
const RECORD_OTHER =
  '/repo/.behavior/v1.x/.skepticism/inventory.of=skepticism.case=s002-unused.md';

const TEST_CASES = [
  {
    description: 'a record cited by slug, inside the glob, loads',
    given: {
      text: 'the cache read 0.3% (record: s001-cache-read)',
      matched: [RECORD, RECORD_OTHER],
    },
    expect: { inGlob: [RECORD], outGlob: [] },
  },
  {
    description: 'a record never cited does not load',
    given: { text: 'no cite here', matched: [RECORD, RECORD_OTHER] },
    expect: { inGlob: [], outGlob: [] },
  },
  {
    description:
      'a cited record that is absent loads naught, and is no outside cite',
    given: { text: 'see (record: s999-absent)', matched: [RECORD] },
    expect: { inGlob: [], outGlob: [] },
  },
  {
    description:
      'a path cite inside the glob loads, with its line suffix read off',
    given: {
      text: 'read: .behavior/v1.x/.skepticism/inventory.of=skepticism.case=s002-unused.md:4 holds it',
      matched: [RECORD, RECORD_OTHER],
    },
    expect: { inGlob: [RECORD_OTHER], outGlob: [] },
  },
  {
    description: 'a path cite outside the glob is named, never loaded',
    given: {
      text: 'read: src/hooks/guard.sh:12 refuses it',
      matched: [RECORD],
    },
    expect: { inGlob: [], outGlob: ['src/hooks/guard.sh'] },
  },
  {
    description: 'a bare word with a dot is no path cite',
    given: { text: 'it ran on node.js and v4.1', matched: [RECORD] },
    expect: { inGlob: [], outGlob: [] },
  },
];

describe('asInstinctCitesOfText', () => {
  TEST_CASES.map((thisCase, index) =>
    given(`[case${index + 1}] ${thisCase.description}`, () => {
      when('[t0] the cites are read', () => {
        then('they match', () => {
          expect(
            asInstinctCitesOfText({ cwd: CWD, ...thisCase.given }),
          ).toEqual(thisCase.expect);
        });
      });
    }),
  );
});
