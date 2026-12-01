import { asInstinctAskPrefix } from './asInstinctAskPrefix';

const BRIEF_A = { path: 'a.md', content: 'aaaa' };
const BRIEF_B = { path: 'b.md', content: 'bb' };

describe('asInstinctAskPrefix', () => {
  test('it sums the chars and names each brief share, in order', () => {
    const prefix = asInstinctAskPrefix({ briefs: [BRIEF_A, BRIEF_B] });
    expect(prefix.chars).toEqual(6);
    expect(prefix.briefs).toEqual([
      { path: 'a.md', chars: 4 },
      { path: 'b.md', chars: 2 },
    ]);
    expect(prefix.sha256).toMatch(/^[0-9a-f]{64}$/);
  });

  test('one set of briefs in one order hashes the same each time', () => {
    expect(asInstinctAskPrefix({ briefs: [BRIEF_A, BRIEF_B] }).sha256).toEqual(
      asInstinctAskPrefix({ briefs: [BRIEF_A, BRIEF_B] }).sha256,
    );
  });

  test('a change of content or of order is a new prefix: the cache cannot serve it', () => {
    const base = asInstinctAskPrefix({ briefs: [BRIEF_A, BRIEF_B] }).sha256;
    expect(
      asInstinctAskPrefix({ briefs: [BRIEF_B, BRIEF_A] }).sha256,
    ).not.toEqual(base);
    expect(
      asInstinctAskPrefix({ briefs: [BRIEF_A, { ...BRIEF_B, content: 'bc' }] })
        .sha256,
    ).not.toEqual(base);
  });
});
