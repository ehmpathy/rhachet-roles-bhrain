import * as path from 'path';

/**
 * .what = the two kinds of cascade: `later` is ours, put off; `reseed` is another owner's
 */
export type CascadeKind = 'later' | 'reseed';

/** where a cascade of each kind is written, for a refusal to print */
export const CASCADE_PATH_OWED = {
  later: '.cascades/CL00N-<slug>.md',
  reseed: '.cascades/CR00N-<slug>.md',
} as const satisfies Record<CascadeKind, string>;

/**
 * .what = the kind of a cascade, told by its filename alone
 * .why = the name is the one place its kind is written, so no head can say another
 * .note = told by its whole form: `CL` or `CR`, digits, a dash. null for any other file, so a
 *         word that merely begins so (`CLEAN-notes.md`) bars no arrival for want of its answers
 * .note = this is the one place the form is said. the list, the check of a name, and the arrival
 *         each ask here
 */
export const asCascadeKind = (input: { path: string }): CascadeKind | null => {
  const mark = path.basename(input.path).match(/^(CL|CR)\d+-/)?.[1];
  if (mark === 'CL') return 'later';
  if (mark === 'CR') return 'reseed';
  return null;
};

/**
 * .what = the cascade a line names by path, with its kind; null where the line names none
 * .why = an answer names its cascade in prose (`- orphaned: no. .cascades/CR001-….md`), so the
 *        path is found within the words around it
 */
export const asCascadePathOfText = (input: {
  text: string | null;
}): { path: string; kind: CascadeKind | null } | null => {
  const matched = input.text?.match(
    /[^\s`'"()[\]]*\.cascades\/[^\s`'"()[\]]+\.md/,
  );
  if (!matched) return null;
  return { path: matched[0], kind: asCascadeKind({ path: matched[0] }) };
};
