/**
 * .what = the index file name, and the case file name of one slug, by the seeds layout
 * .why = the coordinate form this repo already walks, so no new shape (research 7); a slug, never
 *        an ordinal (rule.forbid.itemization-without-coordinates)
 */
export const SKEPTICISM_FILES = {
  index: 'inventory.of=skepticism._.md',
  caseOf: (input: { slug: string }): string =>
    `inventory.of=skepticism.case=${input.slug}.md`,
  casePattern: /^inventory\.of=skepticism\.case=(.+)\.md$/,
} as const;
