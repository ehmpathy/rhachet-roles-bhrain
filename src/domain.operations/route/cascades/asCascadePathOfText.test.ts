import { asCascadePathOfText } from './asCascadePathOfText';

describe('asCascadePathOfText', () => {
  const TEST_CASES: {
    description: string;
    given: string | null;
    expect: ReturnType<typeof asCascadePathOfText>;
  }[] = [
    {
      description: 'a bare path of a later one',
      given: '.cascades/CL001-reader.md',
      expect: { path: '.cascades/CL001-reader.md', kind: 'later' },
    },
    {
      description: 'a path amid words, of a reseed',
      given: 'no. .cascades/CR001-tide-feed.md, for the feed owner',
      expect: { path: '.cascades/CR001-tide-feed.md', kind: 'reseed' },
    },
    {
      description: 'a path in backticks',
      given: 'no. `.cascades/CR001-tide-feed.md`',
      expect: { path: '.cascades/CR001-tide-feed.md', kind: 'reseed' },
    },
    {
      description: 'a path from the repo root',
      given: 'no. .behavior/v1.surf/.cascades/CL002-x.md.',
      expect: {
        path: '.behavior/v1.surf/.cascades/CL002-x.md',
        kind: 'later',
      },
    },
    {
      description: 'a file that is neither kind',
      given: '.cascades/notes.md',
      expect: { path: '.cascades/notes.md', kind: null },
    },
    {
      description: 'a word that begins as a later one does',
      given: '.cascades/CLEAN-notes.md',
      expect: { path: '.cascades/CLEAN-notes.md', kind: null },
    },
    {
      description: 'a word that begins as a reseed does',
      given: '.cascades/CRASH.md',
      expect: { path: '.cascades/CRASH.md', kind: null },
    },
    {
      description: 'a mark with no number is no form of either',
      given: '.cascades/CL-reader.md',
      expect: { path: '.cascades/CL-reader.md', kind: null },
    },
    {
      description: 'words that name none',
      given: 'no. none, it is ours to keep',
      expect: null,
    },
    { description: 'no line at all', given: null, expect: null },
  ];

  TEST_CASES.forEach((thisCase) =>
    test(thisCase.description, () => {
      expect(asCascadePathOfText({ text: thisCase.given })).toEqual(
        thisCase.expect,
      );
    }),
  );
});
