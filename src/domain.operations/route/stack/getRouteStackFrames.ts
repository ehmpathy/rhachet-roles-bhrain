import * as fs from 'fs';

import { isErrorOfAbsence } from '@src/utils/fs/isErrorOfAbsence';

import { asRouteStackFrames, type RouteStackFrame } from './asRouteStackFrames';

/**
 * .what = the frames of a stack file, oldest first; an absent file is an empty stack
 * .why = an empty stack removes its file, so absence is the normal empty case; any other read
 *        fault throws (rule.forbid.failhide)
 */
export const getRouteStackFrames = (input: {
  stackPath: string;
}): RouteStackFrame[] => {
  try {
    return asRouteStackFrames({
      body: fs.readFileSync(input.stackPath, 'utf-8'),
    });
  } catch (error) {
    if (isErrorOfAbsence({ error })) return [];
    throw error;
  }
};
