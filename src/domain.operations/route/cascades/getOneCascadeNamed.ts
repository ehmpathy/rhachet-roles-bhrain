import { basename, join, relative } from 'path';

import type { TreeLeaf } from '@src/infra/cli/asTreeLeaves';

import { asRefusalFact, asRefusalTree } from '../asRefusalTree';
import { asRouteDocPaths } from '../asRouteDocPaths';
import { asRoutePathAbs } from '../asRoutePathAbs';
import {
  asCascadePathOfText,
  CASCADE_KINDS,
  type CascadeKind,
} from './asCascadePathOfText';
import { getAllCascades } from './getAllCascades';

/**
 * .what = finds the cascade an answer names, or says why it cannot stand: none is named, one of
 *         the other kind is, this route has no file there, or the one there was dropped
 * .why = work left behind with no file is lost with the round, so an answer that leaves some
 *        behind passes only where its file is among the route's own, and still owed
 */
export const getOneCascadeNamed = async (input: {
  /** the concern the answer is on: `blocker.2` */
  about: string;
  /** what the line that names it says; which line that is follows from the kind */
  value: string | null;
  kind: CascadeKind;
  /** the doc the line was read from, as a driver would type it */
  docPath: string;
  /** where none is named, the way to name one */
  wayToName: TreeLeaf;
  route: string;
  repoRoot: string;
}): Promise<
  | { cascade: { path: string; text: string }; refusal: null }
  | { cascade: null; refusal: string }
> => {
  const from = `in: ${input.docPath}`;
  const template = 'the template in rule.always.itemize-the-cascades';
  const owed = CASCADE_KINDS[input.kind];
  const named = asCascadePathOfText({ text: input.value });

  // no cascade is named
  if (!named)
    return {
      cascade: null,
      refusal: asRefusalTree({
        headline: `${input.about} leaves work behind, and names no cascade`,
        leaves: [
          from,
          asRefusalFact({ key: owed.key, value: input.value || '?' }),
          `write it at ${owed.pathOwed}, from ${template}`,
          input.wayToName,
        ],
      }),
    };

  // one of the other kind is named
  const namedFact = asRefusalFact({ key: owed.key, value: named.path });
  if (named.kind !== input.kind)
    return {
      cascade: null,
      refusal: asRefusalTree({
        headline: `${input.about} names a cascade that is not a ${owed.mark}`,
        leaves: [
          from,
          namedFact,
          owed.why,
          `write it at ${owed.pathOwed}, and name it there, then run this again`,
        ],
      }),
    };

  // one is named, and this route has none there. it is looked for in the same list the arrival and
  // the halt read, since a cascade kept elsewhere would pass here and be seen by neither
  const places = asRouteDocPaths({
    path: named.path,
    route: input.route,
    repoRoot: input.repoRoot,
  });
  const routeAbs = asRoutePathAbs({
    path: input.route,
    repoRoot: input.repoRoot,
  });
  const cascades = await getAllCascades({ route: input.route });
  const cascade = cascades.find((one) =>
    places.includes(join(routeAbs, one.path)),
  );
  if (!cascade)
    return {
      cascade: null,
      refusal: asRefusalTree({
        headline: `${input.about} names a cascade that is not there`,
        leaves: [
          from,
          namedFact,
          asRefusalFact({
            key: 'looked at',
            value: relative(
              input.repoRoot,
              join(routeAbs, '.cascades', basename(named.path)),
            ),
          }),
          `write it there, from ${template}, then run this again`,
        ],
      }),
    };

  // it is there, and is no longer owed. neither the arrival nor the shipgate reads a dropped one,
  // so work filed in it would be lost. one already sent has its task, so it passes
  if (cascade.status === 'dropped')
    return {
      cascade: null,
      refusal: asRefusalTree({
        headline: `${input.about} names a cascade that was dropped, so it is never sent`,
        leaves: [
          from,
          namedFact,
          asRefusalFact({ key: 'task', value: cascade.task ?? '?' }),
          `write a new one at ${owed.pathOwed}, from ${template}`,
          input.wayToName,
        ],
      }),
    };

  return { cascade: { path: named.path, text: cascade.text }, refusal: null };
};
