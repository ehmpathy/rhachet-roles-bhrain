import { STOP_HOLD_CAP } from './STOP_HOLD_CAP';

/**
 * .what = the note a stop check prints when its cap of holds is met
 * .why = one render for every stop check, so the cap text cannot drift between them
 */
export const asStopCappedLines = (input: {
  check: string;
  stillHeld: string[];
}): string[] => [
  '🦉 the stop passes; the cap was met',
  '',
  `💎 ${input.check}`,
  `   ├─ held ${STOP_HOLD_CAP} stops this turn, so this stop passes`,
  ...input.stillHeld.map(
    (held, index) =>
      `   ${index === input.stillHeld.length - 1 ? '└─' : '├─'} still held: ${held}`,
  ),
];
