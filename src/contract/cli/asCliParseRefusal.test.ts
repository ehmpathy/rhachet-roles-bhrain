import { asCliParseRefusal } from './asCliParseRefusal';

describe('asCliParseRefusal', () => {
  test('a parse refusal renders as one ConstraintError header, its fix under hint', () => {
    const stderr = asCliParseRefusal({
      skill: 'instinct.of',
      fault: 'unrecognized flag(s): --rol',
      hint: null,
    });
    expect(stderr).toContain(
      '✋ ConstraintError: instinct.of: unrecognized flag(s): --rol',
    );
    expect(stderr).toContain('see every flag with: rhx instinct.of --help');
    expect(stderr.endsWith('\n')).toBe(true);
    expect(stderr).toMatchSnapshot();
  });

  test('a named hint replaces the --help fallback', () => {
    const stderr = asCliParseRefusal({
      skill: 'instinct._.cost',
      fault: '--at needs a value',
      hint: 'name an ask dir; list them with: rhx instinct._.cost --of tree',
    });
    expect(stderr).toContain(
      'hint: name an ask dir; list them with: rhx instinct._.cost --of tree',
    );
    expect(stderr).not.toContain('--help');
    expect(stderr).toMatchSnapshot();
  });
});
