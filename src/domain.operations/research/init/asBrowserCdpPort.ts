import { createHash } from 'crypto';

/**
 * .what = the lowest debug port bhrowser binds a session to
 */
const bhrowserCdpPortBase = 9222;

/**
 * .what = how many ports bhrowser spreads its sessions over
 */
const bhrowserCdpPortSpan = 778;

/**
 * .what = how many hex digits of the name's md5 bhrowser reads
 */
const bhrowserCdpHashHexDigits = 4;

/**
 * .what = the debug port bhrowser binds a session to
 * .why = bhrowser 0.3.x derives the port from the tree the session runs from and its name
 *        (browser.lib.sh `browser_cdp_port`: 9222 + md5(`$(pwd -P):name`)[0:4] % 778), and two
 *        names that land on one port share one browser in silence. the researcher picks its names
 *        so they never collide, and that pick must use bhrowser's own formula
 * .note = `tree` is the physical path the session starts from — the gitroot, where every stone
 *         runs. clamped against the installed skill in asBrowserCdpPort.integration.test.ts; the
 *         peer range is bound to <0.4.0 until bhrowser takes a free port itself (bhrowser#21)
 */
export const asBrowserCdpPort = (input: {
  session: string;
  tree: string;
}): number => {
  const hash = createHash('md5')
    .update(`${input.tree}:${input.session}`)
    .digest('hex');
  return (
    bhrowserCdpPortBase +
    (parseInt(hash.slice(0, bhrowserCdpHashHexDigits), 16) %
      bhrowserCdpPortSpan)
  );
};
