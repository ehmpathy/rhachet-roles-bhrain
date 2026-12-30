import { relative } from 'path';

import { getOneRouteDoc } from '@src/domain.operations/route/getOneRouteDoc';

import {
  asRefusalFact,
  asRefusalTree,
  type RefusalLeaf,
} from '../asRefusalTree';
import {
  asCascadePathOfText,
  CASCADE_PATH_OWED,
  type CascadeKind,
} from './asCascadePathOfText';

/**
 * .what = finds the cascade an answer names, or says why it cannot stand: none is named, one of
 *         the other kind is, or no file is at its path
 * .why = work left behind with no file is lost with the round, so an answer that leaves some
 *        behind passes only where its file is on disk
 */
export const getOneCascadeNamed = async (input: {
  /** the concern the answer is on: `blocker.2` */
  about: string;
  /** the key of the line that names it, and what that line says */
  line: { key: 'later' | 'orphaned'; value: string | null };
  kind: CascadeKind;
  /** the doc the line was read from, as a driver would type it */
  docPath: string;
  /** where none is named, the way to name one */
  wayToName: RefusalLeaf;
  route: string;
  repoRoot: string;
}): Promise<
  | { cascade: { path: string; text: string }; refusal: null }
  | { cascade: null; refusal: string }
> => {
  const from = { text: `in: ${input.docPath}` };
  const template = 'the template in rule.always.itemize-the-cascades';
  const named = asCascadePathOfText({ text: input.line.value });

  // no cascade is named
  if (!named)
    return {
      cascade: null,
      refusal: asRefusalTree({
        headline: `${input.about} leaves work behind, and names no cascade`,
        leaves: [
          from,
          asRefusalFact({
            key: input.line.key,
            value: input.line.value || '?',
          }),
          {
            text: `write it at ${CASCADE_PATH_OWED[input.kind]}, from ${template}`,
          },
          input.wayToName,
        ],
      }),
    };

  // one of the other kind is named
  if (named.kind !== input.kind) {
    const [wants, isFor] =
      input.kind === 'later'
        ? ['a CL', 'a repair put off is ours, so its cascade is a CL']
        : [
            'a CR',
            "what a dispute leaves is another's, so its cascade is a CR",
          ];
    return {
      cascade: null,
      refusal: asRefusalTree({
        headline: `${input.about} names a cascade that is not ${wants}`,
        leaves: [
          from,
          asRefusalFact({ key: input.line.key, value: named.path }),
          { text: isFor },
          {
            text: `write it at ${CASCADE_PATH_OWED[input.kind]}, and name it there, then run this again`,
          },
        ],
      }),
    };
  }

  // one is named, and no file is there
  const doc = await getOneRouteDoc({
    path: named.path,
    route: input.route,
    repoRoot: input.repoRoot,
  });
  if (!doc.found)
    return {
      cascade: null,
      refusal: asRefusalTree({
        headline: `${input.about} names a cascade that is not there`,
        leaves: [
          from,
          asRefusalFact({ key: input.line.key, value: named.path }),
          ...doc.looked.flatMap((path) =>
            asRefusalFact({
              key: 'looked at',
              value: relative(input.repoRoot, path),
            }),
          ),
          { text: `write it there, from ${template}, then run this again` },
        ],
      }),
    };

  return { cascade: { path: named.path, text: doc.found.text }, refusal: null };
};
