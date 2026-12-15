/**
 * .what = whether a section marker opens a line of the file content
 * .why = a marker quoted mid-line (in prose, a code span, a peer's note) is not a landed
 *        section; only a marker at line start counts, so a quote never reads as already closed
 */
export const isLearnSectionMarkerPresent = (input: {
  content: string;
  marker: string;
}): boolean =>
  input.content.split('\n').some((line) => line.startsWith(input.marker));
