import { basename } from 'path';

/**
 * .what = the name a cascade goes by: its filename, with no `.md`
 * .why = a refusal and the halt list each name the same file, so both must say it alike
 */
export const asCascadeName = (input: { path: string }): string =>
  basename(input.path, '.md');
