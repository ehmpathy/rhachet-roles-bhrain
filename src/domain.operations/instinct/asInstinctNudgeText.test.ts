import { asInstinctNudgeText } from './asInstinctNudgeText';

const INSTINCT = {
  slug: 'question-fundamentals',
  purpose: 'was the concept understood deeply enough?',
};
const CONTRADICTION = {
  claim: 'the fixture was stale (record: fixture-was-stale)',
  concern:
    'record "fixture-was-stale" is stale: fixture.json moved since it was read',
};

describe('asInstinctNudgeText', () => {
  test('names the instinct, each claim beside its concern, and the ask', () => {
    const text = asInstinctNudgeText({
      instinct: {
        slug: 'question-assumptions',
        purpose: 'what here was assumed, unquestioned?',
      },
      concerns: [
        { claim: 'the token expired.', concern: 'no read shows the expiry' },
        { claim: 'the cache is warm.', concern: 'no hit rate named' },
      ],
      contradictions: [],
    });
    expect(text).toMatchSnapshot();
    expect(text).toContain('🫧 instinct question-assumptions');
    expect(text).toContain('├─ "the token expired."');
    expect(text).toContain('└─ "the cache is warm."');
    expect(text).toContain('`read:`');
  });

  test('a contradiction alone is signed by the records, never by an instinct purpose', () => {
    const text = asInstinctNudgeText({
      instinct: INSTINCT,
      concerns: [CONTRADICTION],
      contradictions: [CONTRADICTION],
    });
    expect(text).toMatchSnapshot();
    expect(text).toContain('🫧 records: a cited record does not hold');
    expect(text).not.toContain('was the concept understood deeply enough?');
  });

  test('a contradiction and a judged concern each sit under their own header', () => {
    const text = asInstinctNudgeText({
      instinct: INSTINCT,
      concerns: [
        CONTRADICTION,
        { claim: 'the cache is warm.', concern: 'no hit rate named' },
      ],
      contradictions: [CONTRADICTION],
    });
    expect(text).toMatchSnapshot();
    expect(text.indexOf('🫧 records')).toBeLessThan(
      text.indexOf('🫧 instinct question-fundamentals'),
    );
  });
});
