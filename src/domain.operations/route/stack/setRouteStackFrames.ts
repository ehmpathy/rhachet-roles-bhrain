import * as fs from 'fs';
import * as path from 'path';

import { findsertGitignore } from '@src/domain.operations/route/gitignore/findsertGitignore';

import type { RouteStackFrame } from './asRouteStackFrames';

/**
 * .what = the `.gitignore` of the stacks dir: a stack belongs to one clone, never to git
 */
const GITIGNORE_OF_STACKS =
  '# route stacks belong to one clone; never tracked\n*\n';

/**
 * .what = writes the frames of a stack file, oldest first; an empty stack removes the file
 * .why = one write path for every frame change, so the file shape lives in one place
 *
 * .note = atomic: a temp file, then a rename, so a crash never leaves a half line
 * .note = a tab or newline inside `why` becomes a space, so one frame stays one line
 * .note = the stacks dir carries a self-ignored `.gitignore`, so no stack reaches git
 */
export const setRouteStackFrames = async (input: {
  stackPath: string;
  frames: RouteStackFrame[];
}): Promise<void> => {
  // an empty stack is no file
  if (input.frames.length === 0) {
    fs.rmSync(input.stackPath, { force: true });
    return;
  }

  // write the lines, atomic, into an ignored dir
  const body = input.frames
    .map((frame) =>
      [
        frame.saved ?? '-',
        frame.pushed,
        frame.at,
        frame.why.replace(/[\t\r\n]+/g, ' '),
      ].join('\t'),
    )
    .join('\n');
  await findsertGitignore({
    dir: path.dirname(input.stackPath),
    content: GITIGNORE_OF_STACKS,
  });
  const stackPathTemp = `${input.stackPath}.tmp.${process.pid}`;
  fs.writeFileSync(stackPathTemp, `${body}\n`);
  fs.renameSync(stackPathTemp, input.stackPath);
};
