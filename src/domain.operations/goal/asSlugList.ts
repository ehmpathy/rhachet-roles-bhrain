/**
 * .what = split a comma list of goal slugs
 * .why = a goal links to many goals through one flag
 */
export const asSlugList = (input: {
  value: string | undefined;
}): string[] | undefined => {
  if (!input.value) return undefined;
  const slugs = input.value
    .split(',')
    .map((slug) => slug.trim())
    .filter(Boolean);
  return slugs.length ? slugs : undefined;
};
