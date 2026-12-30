/** one branch of a refusal, with what sits beneath it */
export interface RefusalLeaf {
  text: string;
  under?: string[];
}

/**
 * .what = a refusal as a headline and a tree: what failed, then what was read, then the way out
 * .why = one shape for every refusal that reads a doc, so a driver finds the way out in one place:
 *        the last branch
 */
export const asRefusalTree = (input: {
  headline: string;
  leaves: RefusalLeaf[];
}): string => {
  const lines = [input.headline];
  for (const [index, leaf] of input.leaves.entries()) {
    const isLast = index === input.leaves.length - 1;
    lines.push(`   ${isLast ? '└─' : '├─'} ${leaf.text}`);

    const under = leaf.under ?? [];
    for (const [indexUnder, text] of under.entries())
      lines.push(
        `   ${isLast ? ' ' : '│'}  ${indexUnder === under.length - 1 ? '└─' : '├─'} ${text}`,
      );
  }
  return lines.join('\n');
};

/**
 * .what = one fact read from a doc, as a branch: its key, its value, and what is said of it
 */
export const asRefusalFact = (input: {
  key: string;
  value: string;
  why?: string | null;
}): RefusalLeaf => ({
  text: [
    input.key.padEnd(12),
    [input.value, ...(input.why ? [input.why] : [])].join('   '),
  ].join(' '),
});
