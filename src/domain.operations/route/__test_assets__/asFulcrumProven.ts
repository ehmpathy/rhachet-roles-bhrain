/**
 * .what = the text of a fulcrum that proves its dispute: a head that says what it disputes and
 *         how sure it is, one of the three that fails, and no doubt left open
 * .why = a dispute is refused where its fulcrum does not prove it, so a test of any LATER beat
 *        (the shed tally, the ack, the rewind) must first cite one that does
 *
 * .note = pure text, so the src suites and the blackbox suites share this one copy
 */
export const asFulcrumProven = (input: {
  /** the concern, as `<reviewer>/<round>/<concern>` */
  disputes: string;
}): string =>
  [
    '---',
    'rework: clean',
    'revoke: two-way',
    `disputes: ${input.disputes}`,
    'confidence: 95%',
    'verdict: null',
    '---',
    '',
    '# F001 — the argument the council reads',
    '',
    '- relevant: no. the stone never promised it',
    '- baseless: no. read the stone, line 1',
    '- orphaned: no. none, the shape is as we want it',
    '',
  ].join('\n');
