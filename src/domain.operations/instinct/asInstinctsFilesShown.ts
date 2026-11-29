import * as path from 'node:path';

/**
 * .what = the instincts files a refusal names, relative to the repo, in name order
 * .why = a glob walk returns files in fs order, which varies by host; sorted, the refusal reads
 *        the same on every host, and its snapshot never flakes
 */
export const asInstinctsFilesShown = (input: {
  repoRoot: string;
  files: string[];
}): string[] =>
  input.files.map((file) => path.relative(input.repoRoot, file)).sort();
