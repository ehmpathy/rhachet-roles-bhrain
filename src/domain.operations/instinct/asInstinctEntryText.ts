/**
 * .what = the text blocks of one transcript entry's message, joined
 * .why = a message holds a bare string or an array of blocks; only text blocks are words a
 *        reader saw. tool calls, tool results, and reason blocks are never read
 */
export const asInstinctEntryText = (entry: {
  message?: { content?: unknown };
}): string => {
  const content = entry.message?.content;
  if (typeof content === 'string') return content.trim();
  if (!Array.isArray(content)) return '';
  return content
    .filter((block: { type?: unknown }) => block?.type === 'text')
    .map((block: { text?: unknown }) => String(block.text ?? '').trim())
    .filter((text) => text.length > 0)
    .join('\n\n');
};
