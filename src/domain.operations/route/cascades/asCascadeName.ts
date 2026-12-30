import { basename } from 'path';

/**
 * .what = the name a cascade goes by: its filename, with no `.md`
 */
export const asCascadeName = (input: { path: string }): string =>
  basename(input.path, '.md');
