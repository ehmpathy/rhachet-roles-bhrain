import { isLearnSectionMarkerPresent } from './isLearnSectionMarkerPresent';

const MARKER = '<!-- learn.via.reflect:demo:0a1b2c3d -->';

const TEST_CASES = [
  {
    description: 'a marker that opens a line is present',
    given: { content: `# notes\n\n${MARKER}\n## reflection: demo\n` },
    expect: true,
  },
  {
    description: 'a marker quoted mid-line is not present',
    given: { content: `the close wrote \`${MARKER}\` here\n` },
    expect: false,
  },
  {
    description:
      'a marker for a peer reflection of the same slug is not present',
    given: { content: '<!-- learn.via.reflect:demo:ffffffff -->\n' },
    expect: false,
  },
  {
    description: 'an empty file holds no marker',
    given: { content: '' },
    expect: false,
  },
];

describe('isLearnSectionMarkerPresent', () => {
  TEST_CASES.map((thisCase) =>
    test(thisCase.description, () => {
      expect(
        isLearnSectionMarkerPresent({
          content: thisCase.given.content,
          marker: MARKER,
        }),
      ).toEqual(thisCase.expect);
    }),
  );
});
