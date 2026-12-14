import { asRefusalTree } from './asRefusalTree';

/**
 * .what = renders a fault a stop hook caught, as one treestruct frame under a qualified class header
 * .why = helpful-errors writes its own class lead into `.message`, so a header written again
 *        in front of it reads twice. the shared tree render strips the lead, qualifies it once,
 *        and parts the metadata bag into leaves with the hint as the `fix:` leaf
 */
export const asStopFaultText = (input: { error: Error }): string =>
  asRefusalTree({ error: input.error });
