import { basename } from 'path';

/** where a fulcrum is written, from its route, for a refusal to print */
export const FULCRUM_PATH_OWED =
  '.fulcrums/inventory.of=fulcrums.case=F00N-<slug>.md';

/**
 * .what = the name a fulcrum goes by: its filename, with no `.md` and no word of the inventory
 *         it sits in
 * .why = every file of the inventory opens alike (`inventory.of=fulcrums.case=`), so what a human
 *        tells one from another by is what comes after
 */
export const asFulcrumName = (input: { path: string }): string =>
  basename(input.path, '.md').replace(/^.*\.case=/, '');
