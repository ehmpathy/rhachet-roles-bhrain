/**
 * .what = one transcript entry with only what the instinct reads: its kind flags, and its message
 *         blocks with text kept and every other block reduced to its type
 * .why = a turn's tool results can run to megabytes, and the instinct judges only what the seat
 *        said; `isHumanTurn` needs a block's type alone to tell a tool result from a prompt
 */
export const asInstinctEntryLean = (input: {
  entry: Record<string, unknown>;
}): Record<string, unknown> => {
  const { type, isMeta, isSidechain, isCompactSummary, message } = input.entry;
  const content =
    typeof message === 'object' && message !== null && 'content' in message
      ? message.content
      : undefined;
  return {
    type,
    isMeta,
    isSidechain,
    isCompactSummary,
    message: {
      content: Array.isArray(content) ? content.map(asBlockLean) : content,
    },
  };
};

/**
 * .what = a text block as is; any other block as its type alone
 */
const asBlockLean = (block: unknown): Record<string, unknown> => {
  if (typeof block !== 'object' || block === null) return { type: undefined };
  const type = 'type' in block ? block.type : undefined;
  if (type === 'text' && 'text' in block) return { type, text: block.text };
  return { type };
};
