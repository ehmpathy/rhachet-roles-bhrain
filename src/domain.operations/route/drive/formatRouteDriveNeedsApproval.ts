import { asTreeLeaves } from '@src/infra/cli/asTreeLeaves';

import type { Cascade } from '../cascades/getAllCascades';
import { CONFIDENCE_OF_SURE } from '../fulcrums/asFulcrumConfidence';
import { asRouteStoneSetCommandHead } from '../guard/review/peer/asRouteStoneSetCommandHead';
import { formatRouteDriveHeader } from './formatRouteDriveHeader';

/**
 * .what = formats route.drive output when stone needs human approval
 * .why = allows agent to stop gracefully when blocked on human approval
 *
 * .note = it lists what the human would else have to hunt for: each cascade not yet sent, and
 *         each dispute the driver doubts. a list alone — it never bars an approval, and where
 *         naught is open it says no word
 */
export const formatRouteDriveNeedsApproval = (input: {
  route: string;
  stone: string;
  brain: string | null;
  effort: string | null;
  cascades: Pick<Cascade, 'name' | 'kind' | 'repo' | 'status'>[];
  disputes: { name: string; confidence: string; disputes: string }[];
}): string => {
  const head = asRouteStoneSetCommandHead({ stone: input.stone });
  const approveCmd = `${head} --as approved`;
  const passCmd = `${head} --as passed`;
  return [
    ...formatRouteDriveHeader(input),
    `   └─ halted, human approval required`,
    ...asSectionOfOpen({
      title: 'cascades, to send at the shipgate',
      items: input.cascades
        .filter((cascade) => cascade.status === 'waits')
        .map((cascade) => [cascade.name, cascade.kind, cascade.repo ?? '?']),
    }),
    ...asSectionOfOpen({
      title: `disputes under ${CONFIDENCE_OF_SURE}%`,
      items: input.disputes.map((dispute) => [
        dispute.name,
        dispute.confidence,
        dispute.disputes,
      ]),
    }),
    `      ├─ please ask a human to`,
    `      │  └─ ${approveCmd}`,
    `      │`,
    `      └─ once they do, run`,
    `         └─ ${passCmd}`,
  ].join('\n');
};

/**
 * .what = one titled list within the approval halt, its columns aligned; naught where it is empty
 * .why = cascades and disputes are read the same way, and a title over no list is noise
 */
const asSectionOfOpen = (input: {
  title: string;
  items: string[][];
}): string[] => {
  if (input.items.length === 0) return [];

  // each column is as wide as its widest cell, so the eye runs down it
  const asWidth = (column: number): number =>
    Math.max(...input.items.map((item) => item[column]?.length ?? 0));
  const asLine = (item: string[]): string =>
    item
      .map((cell, column) => cell.padEnd(asWidth(column)))
      .join('   ')
      .trimEnd();
  return [
    `      ├─ ${input.title}`,
    ...asTreeLeaves({
      leaves: input.items.map((item) => asLine(item)),
    }).map((line) => `      │  ${line}`),
    `      │`,
  ];
};
