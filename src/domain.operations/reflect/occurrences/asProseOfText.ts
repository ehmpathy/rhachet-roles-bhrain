/**
 * .what = a clone's passage with code fences, blockquote lines, inline code, and double-quoted
 *         spans removed
 * .why = only the clone's own prose carries its claim; a phrase in a quote, a command, or an
 *        error it pasted is not the clone's own words. a report about excuses quotes them, and a
 *        quoted excuse is a citation, not a claim
 */
export const asProseOfText = (input: { text: string }): string =>
  input.text
    .replace(/```[\s\S]*?```/g, ' ')
    .split('\n')
    .filter((line) => !line.trimStart().startsWith('>'))
    .join('\n')
    .replace(/`[^`\n]*`/g, ' ')
    .replace(/"[^"\n]*"/g, ' ')
    .replace(/“[^”\n]*”/g, ' ');
