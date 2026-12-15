/**
 * .what = the marks that make a depth-7 answer a case rather than a class
 * .why = depth 7 states a law of any seat, in any repo, on any day; a pr number, a date,
 *        or a file ties it to one case, so each is named back to the caller
 */
const PATTERN_PR =
  /(^|[^\w])(#\d+|pr\s*#?\s*\d+|pull\s*(request)?\s*#?\s*\d+)/i;
const PATTERN_DATE =
  /\b\d{4}-\d{2}-\d{2}\b|\b\d{1,2}[/-]\d{1,2}[/-]\d{2,4}\b|\b20\d{6}\b|\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+\d{1,2}\b|\b\d{1,2}\s+(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\b/i;
const PATTERN_FILE =
  /[\w=.-]+\.(md|min|sh|mjs|cjs|js|ts|tsx|json|jsonc|jsonl|yml|yaml|txt|toml|db|csv)\b/i;
const PATTERN_PATH =
  /(^|\s)[.~/][\w.=-]*\/[\w.=/-]+|\b[\w.=-]+\/[\w.=-]+\/[\w.=/-]+/;

export const getAllReflectCaseTells = (input: { text: string }): string[] => [
  ...(PATTERN_PR.test(input.text) ? ['a pr number'] : []),
  ...(PATTERN_DATE.test(input.text) ? ['a date'] : []),
  ...(PATTERN_FILE.test(input.text) || PATTERN_PATH.test(input.text)
    ? ['a file or path']
    : []),
];
