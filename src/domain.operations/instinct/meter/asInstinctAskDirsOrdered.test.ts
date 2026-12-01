import { asInstinctAskDirsOrdered } from './asInstinctAskDirsOrdered';

describe('asInstinctAskDirsOrdered', () => {
  test('only log dir names are asks, sorted oldest first, joined onto the root', () => {
    expect(
      asInstinctAskDirsOrdered({
        root: '/trail',
        names: [
          '2026-11-29T18-47-09-162Z.pid1.aaaa',
          'zzz-debug',
          '2026-11-28T01-00-00-000Z.pid2.bbbb',
        ],
      }),
    ).toEqual([
      '/trail/2026-11-28T01-00-00-000Z.pid2.bbbb',
      '/trail/2026-11-29T18-47-09-162Z.pid1.aaaa',
    ]);
  });

  test('no names is no asks', () => {
    expect(asInstinctAskDirsOrdered({ root: '/trail', names: [] })).toEqual([]);
  });
});
