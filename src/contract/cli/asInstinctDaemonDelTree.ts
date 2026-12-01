/**
 * .what = `rhx instinct._.daemon del` as a tree: what was removed, and what stays
 * .why = a pure render, peer of the get and set trees, so its shape is snapped at the unit grain
 */
export const asInstinctDaemonDelTree = (input: { removed: string }): string =>
  [
    '🦉 as leaves fall',
    '',
    '🫧 instinct._.daemon del',
    `   ├─ removed: ${input.removed}`,
    '   ├─ each daemon exits at its next tick, since no seat is left to serve',
    '   └─ kept: cursors, outboxes, toggles; the next stop of a seat re-registers it',
    '',
  ].join('\n');
