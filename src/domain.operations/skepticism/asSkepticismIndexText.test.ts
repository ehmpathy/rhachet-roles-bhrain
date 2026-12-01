import { asIsoDateStamp } from 'iso-time';

import { asSkepticismIndexText } from './asSkepticismIndexText';

describe('asSkepticismIndexText', () => {
  test('the index counts the records and lists one row each, sorted by slug', () => {
    const text = asSkepticismIndexText({
      records: [
        {
          slug: 'tests-pass',
          claim: 'the unit suite passes',
          read: 'the run reported 51 passed',
          source: { kind: 'command', command: 'rhx git.repo.test', exit: 0 },
          on: asIsoDateStamp('2026-11-27'),
        },
        {
          slug: 'stage-is-prep',
          claim: 'the stage | is prep',
          read: 'serverless.yml sets stage: prep',
          source: { kind: 'path', path: 'serverless.yml', sha256: 'ab12' },
          on: asIsoDateStamp('2026-11-26'),
        },
      ],
    });
    expect(text).toContain('records: 2');
    expect(text.indexOf('| stage-is-prep')).toBeLessThan(
      text.indexOf('| tests-pass'),
    );
    expect(text).toContain('the stage \\| is prep');
    expect(text).toMatchSnapshot();
  });
});
