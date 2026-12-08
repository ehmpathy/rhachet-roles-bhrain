import { getError } from 'test-fns';

import { asRowsOfJsonl } from './asRowsOfJsonl';

describe('asRowsOfJsonl', () => {
  test('each line is one row, and blank lines are skipped', () => {
    const rows = asRowsOfJsonl({ text: '{"a":1}\n\n{"a":2}\n', path: 'x' });
    expect(rows).toEqual([{ a: 1 }, { a: 2 }]);
  });

  test('a torn line halts and names the file and the line', () => {
    const error = getError(() =>
      asRowsOfJsonl({ text: '{"a":1}\n{"a":', path: 'asks.inventory.jsonl' }),
    );
    expect(error.message).toContain('torn line');
    expect(error.message).toContain('asks.inventory.jsonl');
    expect(error.message).toContain('"line": 2');
  });
});
