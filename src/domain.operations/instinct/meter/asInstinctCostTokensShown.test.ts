import { asInstinctCostTokensShown } from './asInstinctCostTokensShown';

describe('asInstinctCostTokensShown', () => {
  test('the four counts read in a fixed order, with thousands separators', () => {
    expect(
      asInstinctCostTokensShown({
        tokens: { input: 1200, cacheRead: 34000, cacheWrite: 0, output: 56 },
      }),
    ).toEqual('input 1,200 · cache read 34,000 · cache write 0 · output 56');
  });
});
