import { SKEPTICISM_FILES } from './SKEPTICISM_FILES';

/**
 * .what = the record slugs a `.skepticism/` dir holds, sorted, from its file names
 * .why = only a case file names a record; the index and any stray file are not records
 */
export const asSkepticismSlugsOfNames = (input: {
  names: string[];
}): string[] =>
  input.names
    .map((name) => SKEPTICISM_FILES.casePattern.exec(name)?.[1] ?? null)
    .filter((slug): slug is string => slug !== null)
    .sort();
