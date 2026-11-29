import { asInstinctConcernLeaves } from './asInstinctConcernLeaves';
import type { InstinctResult } from './stepInstinct';

/**
 * .what = the treestruct stdout of one instinct ask, with its concern count
 * .why = a caller reads the count as a review's caller reads its counts; a human reads each
 *        concern as one branch (rule.require.stdout-is-treestruct)
 */
export const formatInstinctResultTree = (input: {
  result: InstinctResult;
}): string => {
  const { result } = input;

  // plan: what would be judged, and against what, with no brain call
  if (result.status === 'planned')
    return [
      "🦉 here's what the instinct would read",
      '',
      '🫧 instinct --mode plan',
      `   ├─ rules: ${result.rules.length}`,
      `   ├─ refs: ${result.refs.length}`,
      `   ├─ chars: ${result.text.length}`,
      '   └─ text',
      '      ├─',
      ...(result.text || '(empty after the prefilter)')
        .split('\n')
        // a blank text line rides as the bare bar, so no row ends in a space
        .map((line) => (line === '' ? '      │' : `      │  ${line}`)),
      '      └─',
      '',
    ].join('\n');

  // skip: zero cost, and why; a recorded contradiction still speaks, with no brain asked
  if (result.status === 'skipped') {
    const count = result.concerns.length;
    return [
      count === 0 ? '🦉 stillness' : '🦉 a ripple on the pond',
      '',
      '🫧 instinct',
      `   ├─ skipped: ${result.reason}`,
      count === 0
        ? '   └─ 0 concerns'
        : `   └─ ${count} concern${count === 1 ? '' : 's'}, from the record check; no brain was asked`,
      ...asInstinctConcernLeaves({
        concerns: result.concerns,
        indent: '      ',
      }),
      '',
    ].join('\n');
  }

  // asked: the log, then one branch per concern under the count
  const count = result.concerns.length;
  return [
    count === 0 ? '🦉 the pond is still' : '🦉 a ripple on the pond',
    '',
    '🫧 instinct',
    `   ├─ log: ${result.logDir}`,
    `   └─ ${count} concern${count === 1 ? '' : 's'}`,
    ...asInstinctConcernLeaves({ concerns: result.concerns, indent: '      ' }),
    '',
  ].join('\n');
};
