import { DomainLiteral } from 'domain-objects';

/**
 * .what = a coverage entry that links an ask hash to a goal
 * .why = ensures no ask is left behind — every ask must be covered by a goal
 */
export interface AchieverCoverage {
  /**
   * the ask hash (from AchieverAsk.hash)
   */
  hash: string;

  /**
   * the goal slug that covers this ask; null for a no-work close, where no goal was needed
   */
  goalSlug: string | null;

  /**
   * why the ask is closed with no goal: a remark, or a one-line answer that was the whole work
   * .note = optional on read, so a coverage row written before it parses as it did
   */
  closedWhy?: string;

  /**
   * when the coverage was recorded (ISO date string)
   */
  coveredAt: string;
}

export class AchieverCoverage
  extends DomainLiteral<AchieverCoverage>
  implements AchieverCoverage {}
