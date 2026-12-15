import { asLearnClip } from '../asLearnClip';
import { asReflectionOwedStep } from './asReflectionOwedStep';
import { REFLECT_RULES } from './REFLECT_RULES';
import type { Reflection } from './Reflection';

/**
 * .what = one reflection as one list row: its slug, the step owed (or closed), its counts,
 *         and its correction clipped
 * .why = `get` with no slug lists every reflection one line each, so a seat sees at a glance
 *        which owes what; the about is clipped so a long correction never wraps the tree
 */
export const asReflectionRow = (input: { reflection: Reflection }): string => {
  const { reflection } = input;
  const owed = asReflectionOwedStep({ reflection });
  const status = owed ? `owed ${owed.step}` : 'closed';
  const about = asLearnClip({ text: reflection.about, n: 70 });
  return `${reflection.slug}: ${status} · deep ${reflection.depths.length}/${REFLECT_RULES.depths} · wide ${reflection.wides.length}/${REFLECT_RULES.wides} · ${about}`;
};
