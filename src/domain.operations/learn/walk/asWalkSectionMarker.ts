import { createHash } from 'node:crypto';

/**
 * .what = the marker a walk's section opens with in its journal
 * .why = `close` appends once: a marker already in the file means the section already landed.
 *        the marker carries the walk's identity — its id plus a digest of its open instant — so
 *        two trees whose walks share an id on one day never collide in a shared `--file` journal
 * .note = a digest, never the instant itself, so the journal carries no time of day
 */
export const asWalkSectionMarker = (input: {
  walk: { id: string; openedAt: string };
}): string => {
  const digest = createHash('sha256')
    .update(input.walk.openedAt)
    .digest('hex')
    .slice(0, 8);
  return `<!-- learn.via.walk:${input.walk.id}:${digest} -->`;
};
