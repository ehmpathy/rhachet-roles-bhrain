import type * as BrainsAnthropic from 'rhachet-brains-anthropic';

import { isModuleNotFoundOf } from './isModuleNotFoundOf';

/**
 * .what = the `rhachet-brains-anthropic` module, or null where the consumer has not installed it
 * .why = the package ships as this repo's devDependency, so a consumer may lack it; a static
 *        import would crash every instinct surface at load, `get` and `set` included. a lazy load
 *        lets the surface name the fault and its fix
 * .note = only a not-found of this module itself reads as absent; any other load fault is a
 *         defect, and is thrown
 */
export const getOneBrainsAnthropicModuleOrNull = ():
  | typeof BrainsAnthropic
  | null => {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    return require('rhachet-brains-anthropic');
  } catch (error) {
    if (!isModuleNotFoundOf({ error, name: 'rhachet-brains-anthropic' }))
      throw error;
    return null;
  }
};
