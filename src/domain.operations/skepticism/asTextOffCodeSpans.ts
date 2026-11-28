type LineOfProse = { line: string; prose: string };

/**
 * .what = each line of a text outside fenced code, beside its prose with inline code spans cut
 * .why = a form shown in code is a mention, never a claim; the citation reader must see only the
 *        prose a seat asserts in
 * .note = a fence opens and closes on a line that starts with three backticks or tildes; the fence
 *         lines themselves carry no prose
 */
export const asTextOffCodeSpans = (input: { text: string }): LineOfProse[] => {
  const seed: { inFence: boolean; lines: LineOfProse[] } = {
    inFence: false,
    lines: [],
  };
  return input.text.split('\n').reduce((acc, line) => {
    const isFence = /^\s*(```|~~~)/.test(line);
    if (isFence) return { inFence: !acc.inFence, lines: acc.lines };
    if (acc.inFence) return acc;
    const prose = line.replace(/`[^`]*`/g, '');
    return { inFence: acc.inFence, lines: [...acc.lines, { line, prose }] };
  }, seed).lines;
};
