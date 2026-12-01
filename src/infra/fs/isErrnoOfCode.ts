/**
 * .what = whether a caught value is a node fs error with the given errno code
 * .why = a node core error crosses realms (a jest vm, a worker) where it is no instance of this
 *        realm's Error, so an `instanceof Error` guard rethrows an absence or a collision the
 *        caller meant to absorb; the code is the one field every realm keeps
 */
export const isErrnoOfCode = (input: {
  error: unknown;
  code: string;
}): boolean =>
  typeof input.error === 'object' &&
  input.error !== null &&
  'code' in input.error &&
  input.error.code === input.code;
