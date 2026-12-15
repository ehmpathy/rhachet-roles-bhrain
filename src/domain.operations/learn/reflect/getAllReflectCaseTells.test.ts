import { getAllReflectCaseTells } from './getAllReflectCaseTells';

const LAW =
  'a role that depends on a reader to recall a principle at the moment of action will fail';

const TEST_CASES = [
  { description: 'a law alone has no tell', text: LAW, tells: [] },
  {
    description: 'a hash pr number',
    text: `${LAW}, see #4821`,
    tells: ['a pr number'],
  },
  {
    description: 'a worded pr number',
    text: `${LAW}, as in PR 77`,
    tells: ['a pr number'],
  },
  {
    description: 'an iso date',
    text: `${LAW} since 2026-11-04`,
    tells: ['a date'],
  },
  {
    description: 'a month and day',
    text: `${LAW} since Nov 4`,
    tells: ['a date'],
  },
  {
    description: 'a file name',
    text: `${LAW}; rule.always.check.md never fired`,
    tells: ['a file or path'],
  },
  {
    description: 'a path',
    text: `${LAW} under .agent/repo=.this/role=any/briefs`,
    tells: ['a file or path'],
  },
  {
    description: 'two tells at once',
    text: `${LAW} in #12 on 2026-11-04`,
    tells: ['a pr number', 'a date'],
  },
];

describe('getAllReflectCaseTells', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(getAllReflectCaseTells({ text: thisCase.text })).toEqual(
        thisCase.tells,
      );
    }),
  );
});
