import { MalfunctionError } from 'helpful-errors';

/**
 * .what = one saved position on a route stack
 * .why = a push saves the route the caller was bound to, so a pop rebinds it
 *
 * .note = saved is null when the caller was bound to no route at push time; a pop then unbinds
 * .note = at is a date, never a time (rule.forbid.timestamps-in-route-artifacts)
 */
export interface RouteStackFrame {
  saved: string | null;
  pushed: string;
  at: string;
  why: string;
}

/**
 * .what = the frames of a stack file body, oldest first
 * .why = the file is `saved \t pushed \t at \t why` per line; `-` marks no saved route
 *
 * .note = a blank line is skipped; a line with fewer than two fields is refused, never guessed
 */
export const asRouteStackFrames = (input: {
  body: string;
}): RouteStackFrame[] =>
  input.body
    .split('\n')
    .filter((line) => line.trim().length > 0)
    .map((line) => asRouteStackFrame({ line }));

/**
 * .what = one frame from one tsv line
 */
const asRouteStackFrame = (input: { line: string }): RouteStackFrame => {
  const [saved, pushed, at, why] = input.line.split('\t');
  if (!saved || !pushed)
    throw new MalfunctionError(
      'a route stack line lacks a saved or pushed route',
      {
        line: input.line,
        hint: 'each line of a stack file is saved<TAB>pushed<TAB>at<TAB>why',
      },
    );
  return {
    saved: saved === '-' ? null : saved,
    pushed,
    at: at ?? '',
    why: why ?? '',
  };
};
