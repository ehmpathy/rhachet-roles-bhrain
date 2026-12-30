import * as path from 'path';

/**
 * .what = the two kinds of cascade: `later` is ours, put off; `reseed` is another owner's
 */
export type CascadeKind = 'later' | 'reseed';

/**
 * .what = all that is true of each kind of cascade, said once
 * .why = its mark, the line that names it, and where it is written go together, so a caller says
 *        the kind and no pair that disagrees can be built
 */
export const CASCADE_KINDS = {
  later: {
    mark: 'CL',
    key: 'later',
    pathOwed: '.cascades/CL00N-<slug>.md',
    why: 'a repair put off is ours, so its cascade is a CL',
  },
  reseed: {
    mark: 'CR',
    key: 'orphaned',
    pathOwed: '.cascades/CR00N-<slug>.md',
    why: "what a dispute leaves is another's, so its cascade is a CR",
  },
} as const satisfies Record<
  CascadeKind,
  { mark: string; key: string; pathOwed: string; why: string }
>;

/**
 * .what = the kind of a cascade, told by its filename alone
 * .why = the name is the one place its kind is written, so no head can say another
 * .note = told by its whole form: `CL` or `CR`, digits, a dash. null for any other file, so a
 *         word that merely begins so (`CLEAN-notes.md`) bars no arrival for want of its answers
 * .note = this is the one place the form is said. the list, the check of a name, and the arrival
 *         each ask here
 */
export const asCascadeKind = (input: { path: string }): CascadeKind | null => {
  const mark = path.basename(input.path).match(/^([A-Z]+)\d+-/)?.[1];
  const kinds: CascadeKind[] = ['later', 'reseed'];
  return kinds.find((kind) => CASCADE_KINDS[kind].mark === mark) ?? null;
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
