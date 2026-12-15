import { isLearnerStateObject } from '../isLearnerStateObject';
import type { Walk } from './Walk';

/**
 * .what = whether a parsed state value holds the fields every walk record carries
 * .why = the dao narrows a read by this check, so a drifted record fails loud at the read,
 *        never later as an undefined field deep in a render
 */
export const isWalkRecord = (value: unknown): value is Walk =>
  isLearnerStateObject(value) &&
  typeof value.id === 'string' &&
  typeof value.openedAt === 'string' &&
  typeof value.openedTurn === 'number' &&
  typeof value.lastPromptedAt === 'string' &&
  typeof value.stalls === 'number' &&
  Array.isArray(value.stops) &&
  (value.closedAt === null || typeof value.closedAt === 'string');
