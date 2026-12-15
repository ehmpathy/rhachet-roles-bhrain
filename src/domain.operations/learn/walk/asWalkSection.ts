import { asLearnIsoDate } from '../asLearnIsoDate';
import { asWalkSectionMarker } from './asWalkSectionMarker';
import { getAllWalkLearnItems } from './getAllWalkLearnItems';
import { WALK_RULES } from './WALK_RULES';
import type { Walk } from './Walk';

/**
 * .what = one closed walk as a journal section: its stops in order, each learn item tagged
 * .why = the journal is how a walk outlives the session; dates only, no clock time, so a
 *        reread diff stays quiet
 */
export const asWalkSection = (input: {
  walk: Walk;
  closedOn: string;
  captured: string | null;
}): string => {
  const { walk } = input;
  const lines = [
    asWalkSectionMarker({ walk }),
    `## walk: ${walk.id}`,
    '',
    `- opened: ${asLearnIsoDate({ iso: walk.openedAt })} · closed: ${input.closedOn}`,
    ...(input.captured ? [`- captured: ${input.captured}`] : []),
    ...walk.stops.flatMap((stop) => [
      '',
      // the journal is read by a human, so each stop's title heads its block, never its key
      `### ${WALK_RULES.stops.find((rule) => rule.key === stop.key)?.title ?? stop.key}`,
      ...(stop.key === 'learn'
        ? getAllWalkLearnItems({ say: stop.say }).items.map(
            (item) => `- ${item.tag}: ${item.text}`,
          )
        : [stop.say]),
    ]),
    '',
  ];
  return lines.join('\n');
};
