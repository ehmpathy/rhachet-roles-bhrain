import type {
  Occurrence,
  OccurrencePattern,
} from '@src/domain.objects/Reflector/OccurrenceReport';
import { asTreeBranchMarkers } from '@src/infra/cli/asTreeBranchMarkers';

import { getAllAnswerShapesOfCheck } from './getAllAnswerShapesOfCheck';

/**
 * .what = the lines a stop check prints when it holds the stop
 * .why = the clone must read, for each held line, why it is unacceptable, the act that clears
 *        it, and the answers the check accepts; the answers render from the source the check parses
 */
export const asStopHaltLines = (input: {
  check: 'solution' | 'charter';
  held: { pattern: OccurrencePattern; occurrence: Occurrence }[];
  remember: string;
}): string[] => {
  const answers = getAllAnswerShapesOfCheck({ check: input.check });
  return [
    '🦉 an excuse is not a solution',
    '',
    `💎 achieve.resilience.via.${input.check}`,
    ...input.held.flatMap(({ pattern, occurrence }) => [
      `   ├─ ✋ held: ${pattern.label}`,
      `   │  ├─ the line: ${occurrence.head}`,
      `   │  ├─ why: ${pattern.why ?? 'n/a'}`,
      `   │  └─ cure: ${pattern.cure ?? 'n/a'}`,
    ]),
    '   ├─ answers this check accepts',
    ...answers.map((answer, index) => {
      const { elbow } = asTreeBranchMarkers({
        isLast: index === answers.length - 1,
      });
      return `   │  ${elbow} ${answer.shape} — ${answer.means}`;
    }),
    '   │',
    `   └─ remember: ${input.remember}`,
  ];
};
