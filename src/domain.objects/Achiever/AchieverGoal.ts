import { DomainLiteral } from 'domain-objects';
import type { PickOne } from 'type-fns';

/**
 * .what = status choices for a goal
 * .why = explicit state machine for goal lifecycle
 *
 * incomplete → enqueued → inflight → fulfilled
 *                  ↓
 *              blocked
 *
 * two more terminals close a goal the clone will not carry now:
 * - declined: the goal is refused; the reason says why
 * - deferred: the goal waits on a time or an event; the reason says when
 */
export type AchieverGoalStatusChoice =
  | 'incomplete'
  | 'blocked'
  | 'enqueued'
  | 'inflight'
  | 'fulfilled'
  | 'declined'
  | 'deferred';

/**
 * .what = the statuses that owe a stated reason, and the question each reason answers
 */
export const GOAL_STATUS_REASON_OWED: Partial<
  Record<AchieverGoalStatusChoice, string>
> = {
  blocked: 'what the goal waits on and who holds it',
  declined: 'why the goal is refused',
  deferred: 'when the goal resumes: a time or an event',
};

/**
 * .what = array of valid status choices for runtime validation
 * .why = enables fail-fast on invalid status values in CLI
 */
export const GOAL_STATUS_CHOICES: AchieverGoalStatusChoice[] = [
  'incomplete',
  'blocked',
  'enqueued',
  'inflight',
  'fulfilled',
  'declined',
  'deferred',
];

/**
 * .what = source of the goal
 * .why = distinguishes peer asks from self-generated goals
 */
export type AchieverGoalSource = 'peer:human' | 'peer:robot' | 'self';

/**
 * .what = the motivation behind a goal
 * .why = forces articulation of why this goal matters
 */
export interface AchieverGoalWhy {
  /**
   * what was said (verbatim or summarized)
   */
  ask: string;

  /**
   * the motivation behind the ask
   */
  purpose: string;

  /**
   * what success enables
   */
  benefit: string;
}

export class AchieverGoalWhy
  extends DomainLiteral<AchieverGoalWhy>
  implements AchieverGoalWhy {}

/**
 * .what = the vision of a goal
 * .why = forces articulation of the desired end state
 */
export interface AchieverGoalWhat {
  /**
   * the desired end state
   */
  outcome: string;
}

export class AchieverGoalWhat
  extends DomainLiteral<AchieverGoalWhat>
  implements AchieverGoalWhat {}

/**
 * .what = the path to achieve a goal
 * .why = forces articulation of approach and verification
 */
export interface AchieverGoalHow {
  /**
   * actionable approach and next step
   */
  task: string;

  /**
   * how to verify completion: a shell command whose exit 0 proves the goal done
   */
  gate: string;

  /**
   * why the gate is prose, not a command; a close then trusts the clone's word
   * .note = absent means the close runs the gate as a command
   */
  gateSelfAttestedWhy?: string;
}

export class AchieverGoalHow
  extends DomainLiteral<AchieverGoalHow>
  implements AchieverGoalHow {}

/**
 * .what = the current status of a goal
 * .why = tracks lifecycle state with reason
 */
export interface AchieverGoalStatus {
  /**
   * the current state
   */
  choice: AchieverGoalStatusChoice;

  /**
   * why this status (verification evidence for fulfilled, blocker for blocked)
   */
  reason: string;
}

export class AchieverGoalStatus
  extends DomainLiteral<AchieverGoalStatus>
  implements AchieverGoalStatus {}

/**
 * .what = what the goal is blocked on (only for status.choice = 'blocked')
 * .why = makes dependencies explicit
 */
export interface AchieverGoalWhen {
  /**
   * blocked until this goal is fulfilled
   */
  goal?: string;

  /**
   * blocked on external event
   */
  event?: string;
}

export class AchieverGoalWhen
  extends DomainLiteral<AchieverGoalWhen>
  implements AchieverGoalWhen {}

/**
 * .what = completeness metadata for a goal
 * .why = enables partial goals with triage reminders
 */
export interface AchieverGoalMeta {
  /**
   * true if all required fields are present
   */
  complete: boolean;

  /**
   * list of absent required fields (e.g., ['why.purpose', 'how.gate'])
   */
  absent: string[];
}

export class AchieverGoalMeta
  extends DomainLiteral<AchieverGoalMeta>
  implements AchieverGoalMeta {}

/**
 * .what = required fields for a complete goal
 * .why = defines what "complete" means
 */
export const GOAL_REQUIRED_FIELDS = [
  'why.ask',
  'why.purpose',
  'why.benefit',
  'what.outcome',
  'how.task',
  'how.gate',
] as const;

/**
 * .what = computes completeness of a goal
 * .why = determines which fields are absent for triage reminders
 */
export const computeGoalCompleteness = (goal: {
  why?: Partial<AchieverGoalWhy>;
  what?: Partial<AchieverGoalWhat>;
  how?: Partial<AchieverGoalHow>;
}): AchieverGoalMeta => {
  const absent: string[] = [];

  // check why fields
  if (!goal.why?.ask) absent.push('why.ask');
  if (!goal.why?.purpose) absent.push('why.purpose');
  if (!goal.why?.benefit) absent.push('why.benefit');

  // check what fields
  if (!goal.what?.outcome) absent.push('what.outcome');

  // check how fields
  if (!goal.how?.task) absent.push('how.task');
  if (!goal.how?.gate) absent.push('how.gate');

  return new AchieverGoalMeta({
    complete: absent.length === 0,
    absent,
  });
};

/**
 * .what = a goal that forces foresight
 * .why = structure unlocks clarity — each field forces a distinct thought
 * .note = fields are optional to support partial goals for quick capture
 */
export interface AchieverGoal {
  /**
   * unique identifier for the goal (required, even for partial goals)
   */
  slug: string;

  /**
   * the motivation (ask, purpose, benefit)
   * optional for partial goals — triage will remind to complete
   */
  why?: Partial<AchieverGoalWhy>;

  /**
   * the vision (outcome)
   * optional for partial goals — triage will remind to complete
   */
  what?: Partial<AchieverGoalWhat>;

  /**
   * the path (task, gate)
   * optional for partial goals — triage will remind to complete
   */
  how?: Partial<AchieverGoalHow>;

  /**
   * the current state (choice, reason)
   */
  status: AchieverGoalStatus;

  /**
   * what the goal is blocked on (only for status.choice = 'blocked')
   * mutually exclusive: either goal or event, not both
   */
  when?: PickOne<AchieverGoalWhen>;

  /**
   * the slug of the goal this one sits under on the goal tree
   * .note = absent means the goal is a root of the tree. it is optional, as `when` is, because a
   *         goal is captured partial and a root carries no parent; a goal file written before the
   *         tree has no such field and reads as a root
   */
  under?: string;

  /**
   * the slugs of goals whose work this goal blends into one act
   * .note = absent means the goal blends with none; same reason as `under`
   */
  blends?: string[];

  /**
   * the slugs of goals that must be done before this one can be
   * .note = absent means no goal blocks it; same reason as `under`
   */
  blockedBy?: string[];

  /**
   * who originated this goal
   */
  source: AchieverGoalSource;

  /**
   * when the goal was created
   */
  createdAt: string;

  /**
   * when the goal was last updated
   */
  updatedAt: string;
}

export class AchieverGoal
  extends DomainLiteral<AchieverGoal>
  implements AchieverGoal
{
  public static nested = {
    why: AchieverGoalWhy,
    what: AchieverGoalWhat,
    how: AchieverGoalHow,
    status: AchieverGoalStatus,
    when: AchieverGoalWhen,
  };
}
