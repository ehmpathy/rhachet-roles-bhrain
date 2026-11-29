import { INSTINCT_COST_FIGURE } from './INSTINCT_COST_FIGURE';

describe('INSTINCT_COST_FIGURE', () => {
  test('an absent figure renders a dash, never a zero', () => {
    expect(INSTINCT_COST_FIGURE.cash({ value: null })).toEqual('—');
    expect(INSTINCT_COST_FIGURE.percent({ value: null })).toEqual('—');
    expect(INSTINCT_COST_FIGURE.mean({ value: null })).toEqual('—');
    expect(INSTINCT_COST_FIGURE.chars({ value: null })).toEqual('—');
  });

  test('a present figure renders in its one form', () => {
    expect(INSTINCT_COST_FIGURE.count({ value: 12345 })).toEqual('12,345');
    expect(INSTINCT_COST_FIGURE.percent({ value: 0.564 })).toEqual('56%');
    expect(INSTINCT_COST_FIGURE.mean({ value: 0.5 })).toEqual('0.50');
    expect(INSTINCT_COST_FIGURE.chars({ value: 1234.6 })).toEqual('1,235');
  });
});
