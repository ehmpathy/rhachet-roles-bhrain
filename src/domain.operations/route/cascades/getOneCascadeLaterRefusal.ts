import { asCascadeLaterRefusal } from './asCascadeLaterRefusal';
import { getAllCascades } from './getAllCascades';

/**
 * .what = the refusal an arrival earns from the first cascade later that cannot wait; null where
 *         each can
 * .why = a concession checks the cascade it names, and one a driver filed by its own eye is named
 *        by none. so the arrival reads every one, and none slips by
 *
 * .note = one that was dropped is work no longer owed, so what it said of the wait is moot
 */
export const getOneCascadeLaterRefusal = async (input: {
  route: string;
}): Promise<string | null> => {
  for (const cascade of await getAllCascades({ route: input.route })) {
    if (cascade.kind !== 'later') continue;
    if (/^dropped\b/i.test(cascade.task ?? '')) continue;

    const refusal = asCascadeLaterRefusal({
      text: cascade.text,
      path: cascade.path,
      wayOut: {
        line: 'repair it now, and say so at its head, then arrive again',
        children: ['task: dropped. repaired in <where>'],
      },
    });
    if (refusal) return refusal;
  }
  return null;
};
