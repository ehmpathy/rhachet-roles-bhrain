import { isLearnerStateObject } from '../isLearnerStateObject';
import type { Reflection } from './Reflection';

/**
 * .what = whether a parsed state value holds the fields every reflection record carries
 * .why = the dao narrows a read by this check, so a drifted record fails loud at the read,
 *        never later as an undefined field deep in a render
 */
export const isReflectionRecord = (value: unknown): value is Reflection =>
  isLearnerStateObject(value) &&
  typeof value.slug === 'string' &&
  typeof value.about === 'string' &&
  typeof value.openedAt === 'string' &&
  typeof value.stalls === 'number' &&
  Array.isArray(value.depths) &&
  Array.isArray(value.wides) &&
  (value.closedAt === null || typeof value.closedAt === 'string');
