import { asVersionOrder } from './asVersionOrder';
import {
  INSTINCT_DAEMON_SCHEMA,
  type InstinctDaemonSession,
} from './InstinctDaemonRecord';

/**
 * .what = the session record after one doorbell press, from the prior record and the press
 * .why = the pure half of the press: same version keeps the generation; a version up hands the
 *        session up (generation + 1); a version down starts its cursors fresh (generation + 1, and
 *        the cursors reset), since a handoff goes only up
 */
export const asInstinctDaemonSessionPressed = (input: {
  prior: InstinctDaemonSession | null;
  press: Omit<InstinctDaemonSession, 'schema' | 'generation'>;
}): { session: InstinctDaemonSession; isCursorsReset: boolean } => {
  const { prior, press } = input;

  // first press: generation 1
  if (!prior)
    return {
      session: { ...press, schema: INSTINCT_DAEMON_SCHEMA, generation: 1 },
      isCursorsReset: false,
    };

  // the roles of every hook that pressed, so two roles share one record
  const roles = [...new Set([...prior.roles, ...press.roles])].sort();
  const order = asVersionOrder({ a: press.version, b: prior.version });
  return {
    session: {
      ...press,
      roles,
      schema: INSTINCT_DAEMON_SCHEMA,
      generation: order === 0 ? prior.generation : prior.generation + 1,
    },
    isCursorsReset: order === -1,
  };
};
