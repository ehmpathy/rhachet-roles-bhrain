/**
 * .what = whether a record slug is kebab-case: lowercase words of letters and digits, one hyphen apart
 * .why = a reply cites the slug as `(record: <slug>)`, and the check finds it by that literal;
 *        a slug with spaces or caps would not survive the citation
 */
export const isSkepticismSlugKebab = (input: { slug: string }): boolean =>
  /^[a-z0-9]+(-[a-z0-9]+)*$/.test(input.slug);
