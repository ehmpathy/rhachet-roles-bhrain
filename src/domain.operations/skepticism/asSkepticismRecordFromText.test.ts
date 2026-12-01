import { ConstraintError } from 'helpful-errors';
import { asIsoDateStamp } from 'iso-time';
import { getError } from 'test-fns';

import { asSkepticismRecordFromText } from './asSkepticismRecordFromText';
import { asSkepticismRecordText } from './asSkepticismRecordText';
import type { SkepticismRecord } from './SkepticismRecord';

const RECORD_OF_PATH: SkepticismRecord = {
  slug: 'stage-is-prep',
  claim: 'the deploy targets prep',
  read: 'serverless.yml sets stage: prep',
  source: { kind: 'path', path: 'serverless.yml', sha256: 'ab12' },
  on: asIsoDateStamp('2026-11-27'),
};
const RECORD_OF_COMMAND: SkepticismRecord = {
  slug: 'tests-pass',
  claim: 'the unit suite passes',
  read: 'the run reported 51 passed',
  source: {
    kind: 'command',
    command: 'rhx git.repo.test --what unit',
    exit: 0,
  },
  on: asIsoDateStamp('2026-11-27'),
};

describe('asSkepticismRecordFromText', () => {
  [RECORD_OF_PATH, RECORD_OF_COMMAND].map((record) =>
    test(`a ${record.source.kind} record survives a round trip through its text`, () => {
      const text = asSkepticismRecordText({ record });
      expect(
        asSkepticismRecordFromText({
          slug: record.slug,
          text,
          pathShown: 'x.md',
        }),
      ).toEqual(record);
    }),
  );

  test('the text of a path record reads one field per line', () => {
    expect(
      asSkepticismRecordText({ record: RECORD_OF_PATH }),
    ).toMatchSnapshot();
  });

  test('a record with no read field fails with the file and the fix', () => {
    const error = getError(() =>
      asSkepticismRecordFromText({
        slug: 'stage-is-prep',
        text: 'claim = the deploy targets prep\nsource.path = a\nsource.sha256 = b\non = 2026-11-27\n',
        pathShown: '.skepticism/inventory.of=skepticism.case=stage-is-prep.md',
      }),
    );
    expect(error.message).toMatch(
      /case=stage-is-prep\.md lacks its read field/,
    );
  });

  test('a command record whose exit is not an integer fails', () => {
    const error = getError(() =>
      asSkepticismRecordFromText({
        slug: 'tests-pass',
        text: 'claim = a\nread = b\nsource.command = c\nsource.exit = zero\non = 2026-11-27\n',
        pathShown: 'x.md',
      }),
    );
    expect(error.message).toMatch(/source\.exit that is not an integer/);
  });

  test('a record whose on is not a date fails as a ConstraintError, named', () => {
    const error = getError(() =>
      asSkepticismRecordFromText({
        slug: 'tests-pass',
        text: 'claim = a\nread = b\nsource.command = c\nsource.exit = 0\non = last tuesday\n',
        pathShown: 'x.md',
      }),
    );
    expect(error).toBeInstanceOf(ConstraintError);
    expect(error.message).toMatch(/x\.md has an on that is not a date/);
  });
});
