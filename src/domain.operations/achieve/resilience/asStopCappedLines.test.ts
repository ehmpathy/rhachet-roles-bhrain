import { asStopCappedLines } from './asStopCappedLines';
import { STOP_HOLD_CAP } from './STOP_HOLD_CAP';

describe('asStopCappedLines', () => {
  test('the note names the check, the cap, and each held cause, the last on the final branch', () => {
    const lines = asStopCappedLines({
      check: 'achieve.resilience.via.solution',
      stillHeld: ['undone — the deploy is not verified.', 'blocked — wait'],
    });
    expect(lines[0]).toEqual('🦉 the stop passes; the cap was met');
    expect(lines).toContain('💎 achieve.resilience.via.solution');
    expect(lines).toContain(
      `   ├─ held ${STOP_HOLD_CAP} stops this turn, so this stop passes`,
    );
    expect(lines.at(-2)).toEqual(
      '   ├─ still held: undone — the deploy is not verified.',
    );
    expect(lines.at(-1)).toEqual('   └─ still held: blocked — wait');
  });
});
