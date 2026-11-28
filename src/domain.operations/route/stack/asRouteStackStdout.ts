import type { RouteStackFrame } from './asRouteStackFrames';

/**
 * .what = the stdout of one route.stack verb: an owl vibe line, a blank, then the 🗿 tree
 * .why = one render for the three verbs, so their fields and glyphs never drift
 *        (rule.require.stdout-is-treestruct, define.bhrain-repo-mascot)
 *
 * .note = get lists saved routes nearest first: the first one listed is the next pop's target
 */
export const asRouteStackStdout = (
  input:
    | {
        verb: 'push';
        changed: boolean;
        saved: string | null;
        bound: string;
        depth: number;
      }
    | { verb: 'pop'; stale: boolean; bound: string | null; depth: number }
    | {
        verb: 'get';
        bound: string | null;
        frames: RouteStackFrame[];
        isTopStale: boolean;
      },
): string => {
  if (input.verb === 'push') {
    if (!input.changed)
      return [
        '🦉 already here',
        '',
        '🗿 route.stack push',
        `   ├─ bound = ${input.bound}`,
        `   └─ depth = ${input.depth} (already bound; no frame pushed)`,
      ].join('\n');
    return [
      '🦉 a step aside, then back',
      '',
      '🗿 route.stack push',
      `   ├─ saved = ${input.saved ?? 'none'}`,
      `   ├─ bound = ${input.bound}`,
      `   └─ depth = ${input.depth}`,
    ].join('\n');
  }

  if (input.verb === 'pop')
    return [
      '🦉 back where we began',
      '',
      '🗿 route.stack pop',
      `   ├─ bound = ${input.bound ?? 'none'}`,
      ...(input.stale
        ? ['   ├─ dropped = a stale frame; its route was already bound']
        : []),
      `   └─ depth = ${asDepthText({ depth: input.depth })}`,
    ].join('\n');

  const framesNearestFirst = [...input.frames].reverse();
  const savedLeaves = framesNearestFirst.map((frame, index) => {
    const glyph = index === framesNearestFirst.length - 1 ? '└─' : '├─';
    const isStale = index === 0 && input.isTopStale;
    const note = isStale
      ? '⚠️ stale — the next pop drops it'
      : `(pushed ${frame.at}${frame.why ? ` — ${frame.why}` : ''})`;
    return `      ${glyph} ${frame.saved ?? 'none'}   ${note}`;
  });
  return [
    '🦉 where the path bends',
    '',
    '🗿 route.stack get',
    `   ├─ bound = ${input.bound ?? 'none'}`,
    ...(savedLeaves.length === 0
      ? ['   └─ saved = none (stack empty)']
      : ['   └─ saved', ...savedLeaves]),
  ].join('\n');
};

/**
 * .what = the depth leaf's text; an empty stack says its file is gone
 */
const asDepthText = (input: { depth: number }): string =>
  input.depth === 0 ? '0 (stack empty, file removed)' : `${input.depth}`;
