import { asTextOffCodeSpans } from './asTextOffCodeSpans';
import { isSkepticismSlugKebab } from './isSkepticismSlugKebab';

/**
 * .what = each `(record: $slug)` citation in a text, with the line that carries it
 * .why = the check verifies each citation against its record; the line is the claim a flag
 *        quotes back, so the seat sees which of its own sentences leans on the record
 *
 * .note = one line may cite several records; a slug cited twice on one line is checked once
 * .note = a cite inside code (a fenced block or an inline span) is a mention of the form, never a
 *         use, and a slug that is no kebab (`<slug>`, `x y`) is a placeholder; neither counts,
 *         since the check must not cry wolf on a reply that explains the record loop
 */
export const asSkepticismCitationsOfText = (input: {
  text: string;
}): Array<{ slug: string; line: string }> =>
  asTextOffCodeSpans({ text: input.text }).flatMap(({ prose, line }) => {
    const slugs = [...prose.matchAll(/\(record:\s*([^)]+?)\s*\)/g)]
      .map((matched) => matched[1]!)
      .filter((slug) => isSkepticismSlugKebab({ slug }));
    return [...new Set(slugs)].map((slug) => ({ slug, line: line.trim() }));
  });
