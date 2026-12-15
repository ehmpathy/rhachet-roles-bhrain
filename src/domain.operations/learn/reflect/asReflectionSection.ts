import { asLearnIsoDate } from '../asLearnIsoDate';
import { asReflectionSectionMarker } from './asReflectionSectionMarker';
import type { Reflection } from './Reflection';

/**
 * .what = the markdown section a closed reflection appends to its reflection md
 * .why = the lesson outlives the session only once it lands in a file; dates, never hours,
 *        since the file may sit in a route (rule.forbid.timestamps-in-route-artifacts)
 */
export const asReflectionSection = (input: {
  reflection: Reflection;
  closedOn: string;
}): string => {
  const { reflection } = input;
  const depths = reflection.depths.flatMap((depth) => [
    '',
    `#### why${depth.n}`,
    `- why: ${depth.why}`,
    `- skepticized: ${depth.skepticized}`,
  ]);
  const wides = reflection.wides.flatMap((wide) => [
    '',
    `#### fix${wide.k} · ${wide.kind} · owner: ${wide.owner}`,
    `- fix: ${wide.fix}`,
  ]);
  return [
    asReflectionSectionMarker({ reflection }),
    `## reflection: ${reflection.slug}`,
    '',
    `- about: ${reflection.about}`,
    `- opened: ${asLearnIsoDate({ iso: reflection.openedAt })} · closed: ${input.closedOn}`,
    '',
    '### deep',
    ...depths,
    '',
    '### wide',
    ...wides,
    '',
  ].join('\n');
};
