import { UnexpectedCodePathError } from 'helpful-errors';

import { asBrowserCdpPort } from './asBrowserCdpPort';
import { getAllProbeSessionNames } from './getAllProbeSessionNames';

/**
 * .what = the most salts tried before the draw gives up
 * .why = with 61 names over 778 ports, a salt clears ~1 time in 10; a thousand misses in a row
 *        means the formula changed, never bad luck
 */
const SALT_ATTEMPTS_MAX = 1000;

/**
 * .what = a candidate prefix for one salt
 * .why = the unsalted name comes first, so most routes read plainly. the salt joins with `_`,
 *        which a research name may not hold (`^[a-z0-9-]+$`), so a salted prefix never equals
 *        the unsalted prefix of another route
 */
const asProbeSessionPrefixCandidate = (input: {
  researchDirName: string;
  salt: number;
}): string =>
  input.salt === 0
    ? input.researchDirName
    : `${input.researchDirName}_s${input.salt}`;

/**
 * .what = whether every session name under a prefix holds a port of its own
 * .why = two names on one port share one browser in bhrowser 0.3.x
 */
const isProbeSessionPrefixPortDistinct = (input: {
  prefix: string;
  tree: string;
}): boolean => {
  const ports = getAllProbeSessionNames({ prefix: input.prefix }).map(
    (session) => asBrowserCdpPort({ session, tree: input.tree }),
  );
  return new Set(ports).size === ports.length;
};

/**
 * .what = the session prefix a research route stamps into its stones
 * .why = bhrowser binds a session to a port hashed from its tree and name, so two parallel
 *        probes in one tree can share one browser and read each other's pages. the prefix is the
 *        research dir's full name (date included, so it never recurs on another day), salted
 *        until every name the route may open — the aim, and each question of each round — holds
 *        a port of its own in `tree`, the physical path the probes start their sessions from
 */
export const getOneProbeSessionPrefix = (input: {
  researchDirName: string;
  tree: string;
}): string => {
  // draw salts in order; keep the first prefix whose names hold distinct ports
  const prefixFound = Array.from({ length: SALT_ATTEMPTS_MAX }, (_, salt) =>
    asProbeSessionPrefixCandidate({
      researchDirName: input.researchDirName,
      salt,
    }),
  ).find((prefix) =>
    isProbeSessionPrefixPortDistinct({ prefix, tree: input.tree }),
  );
  if (prefixFound) return prefixFound;

  // a thousand misses means bhrowser's formula changed
  throw new UnexpectedCodePathError(
    'no salt gave every probe session a distinct port',
    {
      researchDirName: input.researchDirName,
      tree: input.tree,
      attempts: SALT_ATTEMPTS_MAX,
    },
  );
};
