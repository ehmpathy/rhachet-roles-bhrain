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
 * .note = null for a file that is neither a `CL…` nor a `CR…`
 */
export const asCascadeKind = (input: { path: string }): CascadeKind | null => {
  const name = path.basename(input.path);
  if (name.startsWith('CL')) return 'later';
  if (name.startsWith('CR')) return 'reseed';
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
