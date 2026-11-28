import type { SkepticismRecord } from './SkepticismRecord';

/**
 * .what = the case file text of one record: a header, then one `key = value` field per line
 * .why = one field per line lets the check parse a record with no brain, and a human read it in
 *        a pull request at a glance
 */
export const asSkepticismRecordText = (input: {
  record: SkepticismRecord;
}): string => {
  const { record } = input;
  const sourceLines =
    record.source.kind === 'path'
      ? [
          `source.path = ${record.source.path}`,
          `source.sha256 = ${record.source.sha256}`,
        ]
      : [
          `source.command = ${record.source.command}`,
          `source.exit = ${record.source.exit}`,
        ];
  return [
    `# skepticism: ${record.slug}`,
    '',
    `claim = ${record.claim}`,
    `read = ${record.read}`,
    ...sourceLines,
    `on = ${record.on}`,
    '',
  ].join('\n');
};
