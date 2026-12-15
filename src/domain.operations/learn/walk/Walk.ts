import type { WalkStopKey } from './WALK_RULES';

/**
 * .what = one stop of a walk, as recorded
 */
export interface WalkStop {
  key: WalkStopKey;
  say: string;
  turn: number;
  at: string;
}

/**
 * .what = one zoom-out walk: five stops, one per turn, then a close into the journal
 */
export interface Walk {
  id: string;
  openedAt: string;
  openedTurn: number;

  /**
   * .what = when the Stop hook last served this walk a fresh block
   * .why = a lifted walk re-arms only once a full interval has passed since then
   */
  lastPromptedAt: string;
  stalls: number;
  stops: WalkStop[];
  captured: string | null;

  /**
   * .what = when the walk closed; null while it is open
   * .why = an open walk is owed, never due again
   */
  closedAt: string | null;
}

/**
 * .what = what the walk hooks saw of the seat: when it first ran, and the edges of its turns
 * .why = a brain cannot count its own idle time, so the hooks record it at each turn's edge
 */
export interface WalkActivity {
  firstSeenAt: string | null;
  lastStopAt: string | null;
  promptAt: string | null;

  /**
   * .what = the gap from the last Stop to the prompt that began the current turn
   * .why = the idle read the Stop hook trusts; null when no Stop came before the prompt
   */
  idleBeforeMins: number | null;
}
