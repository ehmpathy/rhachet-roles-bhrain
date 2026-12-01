import { getError } from 'test-fns';

import { asInstinctsStateFromText } from './asInstinctsStateFromText';

const PATH_SHOWN = '.meter/instinct.of.json';

describe('asInstinctsStateFromText', () => {
  test('an absent file is an empty state', () => {
    expect(
      asInstinctsStateFromText({ text: null, pathShown: PATH_SHOWN }),
    ).toEqual({});
  });

  test('a blank file is an empty state', () => {
    expect(
      asInstinctsStateFromText({ text: '\n', pathShown: PATH_SHOWN }),
    ).toEqual({});
  });

  test('reads each role and slug', () => {
    expect(
      asInstinctsStateFromText({
        text: '{"skeptic":{"question-assumptions":"enabled","question-solutions":"disabled"}}',
        pathShown: PATH_SHOWN,
      }),
    ).toEqual({
      skeptic: {
        'question-assumptions': 'enabled',
        'question-solutions': 'disabled',
      },
    });
  });

  test('a file that is not json fails loud with its path', async () => {
    const error = await getError(() =>
      asInstinctsStateFromText({ text: '{skeptic', pathShown: PATH_SHOWN }),
    );
    expect(error.message).toContain('does not parse as json');
    expect(error.message).toContain(PATH_SHOWN);
  });

  test('a state outside the two values fails loud with the shape', async () => {
    const error = await getError(() =>
      asInstinctsStateFromText({
        text: '{"skeptic":{"question-assumptions":"on"}}',
        pathShown: PATH_SHOWN,
      }),
    );
    expect(error.message).toContain('a shape instinct.of cannot read');
    expect(error.message).toMatch(/enabled.*\|.*disabled/);
  });
});
