import { asInstinctEntryText } from '@src/domain.operations/instinct/asInstinctEntryText';
import { isHumanTurn } from '@src/domain.operations/transcript/isHumanTurn';

import type { InstinctDaemonLine } from './getOneInstinctDaemonSlice';
import type { InstinctDaemonCursor } from './InstinctDaemonRecord';

/**
 * .what = one turn an instinct has not yet fully judged
 */
export interface InstinctDaemonTurn {
  /**
   * .what = the turn's prompt (as context), then each line past the cursor
   */
  entries: Record<string, unknown>[];

  /**
   * .what = the byte the turn's judged text ends at, where the cursor moves once its verdict lands
   */
  to: number;

  /**
   * .what = the byte the turn's prompt begins at
   */
  turnFrom: number;

  /**
   * .what = whether a later human prompt closed the turn
   */
  isComplete: boolean;

  /**
   * .what = the timestamp of the oldest unjudged line, or null where none carries one
   */
  oldestAt: string | null;

  /**
   * .what = the chars of seat text past the cursor; zero means naught to ask
   */
  chars: number;
}

/**
 * .what = the turns of a slice that hold lines past one instinct's cursor
 * .why = a batch is one turn's unjudged text: a later prompt closes the turn, so an ask judges an
 *        answer with its own question, and a batch never spans two turns' worth of replies under
 *        one prompt
 *
 * .note = lines before `cursor.turnFrom` are another instinct's read; this one skips them
 */
export const asInstinctDaemonTurnsPastCursor = (input: {
  lines: InstinctDaemonLine[];
  cursor: InstinctDaemonCursor;
}): InstinctDaemonTurn[] => {
  // group the lines into turns, each opened by a human prompt (the first may open with none);
  // one pass finds where each turn starts, then each turn is one slice, so a long turn costs
  // linear time, never a copy per line
  const lines = input.lines.filter(
    (line) => line.from >= input.cursor.turnFrom,
  );
  const starts = lines.flatMap((line, index) =>
    index === 0 || isHumanTurn(line.entry) ? [index] : [],
  );
  const groups = starts.map((start, index) =>
    lines.slice(start, starts[index + 1] ?? lines.length),
  );

  // keep each group with a line past the cursor
  return groups.flatMap((group, index) => {
    const prompt = isHumanTurn(group[0]!.entry) ? group[0]! : null;
    const past = group.filter(
      (line) => line !== prompt && line.from >= input.cursor.offset,
    );
    if (past.length === 0) return [];
    const chars = past
      .filter((line) => line.entry.type === 'assistant')
      .map((line) => asInstinctEntryText(line.entry).length)
      .reduce((sum, count) => sum + count, 0);
    return [
      {
        entries: [
          ...(prompt ? [prompt.entry] : []),
          ...past.map((line) => line.entry),
        ],
        to: past[past.length - 1]!.to,
        turnFrom: group[0]!.from,
        isComplete: index < groups.length - 1,
        oldestAt: past.find((line) => line.at !== null)?.at ?? null,
        chars,
      },
    ];
  });
};
