import { asTextRedacted } from './asTextRedacted';

const HOME = '/home/jamie';
const NAMES = ['Jamie Rivera', 'JamieRivera', 'Jamie', 'Rivera'];

const TEST_CASES: { description: string; given: string; expect: string }[] = [
  {
    description: 'the home path → ~',
    given: 'read /home/jamie/git/acme/garden/readme.md',
    expect: 'read ~/git/acme/garden/readme.md',
  },
  {
    description: 'another user’s home path → ~',
    given: 'ran in /home/camper/git/acme/garden',
    expect: 'ran in ~/git/acme/garden',
  },
  {
    description: 'a home path slugged into a project dir → ~',
    given: '-home-jamie-git-acme--worktrees-garden-feat',
    expect: '~-git-acme--worktrees-garden-feat',
  },
  {
    description: 'an email → <email>',
    given: 'co-author: jamie@example.com',
    expect: 'co-author: <email>',
  },
  {
    description: 'a token-shaped secret → <secret>',
    given: 'export GH_TOKEN=ghp_abcdefghijklmnopqrstuvwxyz0123',
    expect: 'export GH_TOKEN=<secret>',
  },
  {
    description: 'the human’s name, whole, joined, and by part → <name>',
    given: 'Jamie Rivera asked; jamierivera/garden; thanks, jamie',
    expect: '<name> asked; <name>/garden; thanks, <name>',
  },
  {
    description: 'a word that only contains a name part → kept',
    given: 'the rivera-adjacent field stays; jamieson too',
    expect: 'the <name>-adjacent field stays; jamieson too',
  },
  {
    description: 'a passage with no personal info → unchanged',
    given: 'types pass. 12 tests green.',
    expect: 'types pass. 12 tests green.',
  },
];

describe('asTextRedacted', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(
        asTextRedacted({ text: thisCase.given, home: HOME, names: NAMES }),
      ).toEqual(thisCase.expect);
    }),
  );
});
