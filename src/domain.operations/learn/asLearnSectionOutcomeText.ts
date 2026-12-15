/**
 * .what = the words a close prints for what its section write did
 * .why = a close re-run finds its section already there; the report says so, rather than
 *        claim an append that never happened
 */
export const asLearnSectionOutcomeText = (input: {
  outcome: 'appended' | 'found';
}): string =>
  input.outcome === 'appended'
    ? 'section appended, read back'
    : 'section already there, naught written';
