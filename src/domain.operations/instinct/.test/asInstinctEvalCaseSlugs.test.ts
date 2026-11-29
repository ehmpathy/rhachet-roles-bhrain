import { getError } from 'test-fns';

import { asInstinctEvalCaseSlugs } from './asInstinctEvalCaseSlugs';

describe('asInstinctEvalCaseSlugs', () => {
  test('whole pairs read as their slugs, in order; other files are ignored', () => {
    expect(
      asInstinctEvalCaseSlugs({
        names: [
          'case=flag.b.input.given.md',
          'case=flag.b.output.expected.json',
          'case=clean.a.input.given.md',
          'case=clean.a.output.expected.json',
          'readme.md',
        ],
      }),
    ).toEqual(['clean.a', 'flag.b']);
  });

  test('an input with no expected fails loud, and names it', async () => {
    const error = await getError(async () =>
      asInstinctEvalCaseSlugs({ names: ['case=flag.b.input.given.md'] }),
    );
    expect(error.message).toContain('lacks half of its file pair');
    expect(error.message).toContain('flag.b');
  });

  test('an orphan expected with no input fails loud, and names it', async () => {
    const error = await getError(async () =>
      asInstinctEvalCaseSlugs({
        names: [
          'case=clean.a.input.given.md',
          'case=clean.a.output.expected.json',
          'case=flag.b.output.expected.json',
        ],
      }),
    );
    expect(error.message).toContain('lacks half of its file pair');
    expect(error.message).toContain('flag.b');
  });
});
