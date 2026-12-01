import { compareStrings } from '@src/utils/compareStrings';

import type { SkepticismRecord } from './SkepticismRecord';

/**
 * .what = a value safe in one markdown table cell
 */
const asCell = (input: { value: string }): string =>
  input.value.replace(/\|/g, '\\|');

/**
 * .what = the index of every record: the count, then one row per case, sorted by slug
 * .why = the index is derived from the cases each write, so it can never drift from them
 */
export const asSkepticismIndexText = (input: {
  records: SkepticismRecord[];
}): string => {
  const rows = [...input.records]
    .sort((a, b) => compareStrings(a.slug, b.slug))
    .map((record) => {
      const source =
        record.source.kind === 'path'
          ? record.source.path
          : `\`${record.source.command}\` → ${record.source.exit}`;
      return `| ${record.slug} | ${asCell({ value: record.claim })} | ${asCell({ value: source })} | ${record.on} |`;
    });
  return [
    '# inventory.of=skepticism',
    '',
    '.what = each claim skepticized once, cited by slug as `(record: $slug)` until its source moves',
    '',
    `records: ${input.records.length}`,
    '',
    '| case | claim | source | on |',
    '|---|---|---|---|',
    ...rows,
    '',
  ].join('\n');
};
