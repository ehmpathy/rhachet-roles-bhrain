/**
 * .what = one depth record: a cause, the strongest case against it, and the turn it landed in
 */
export interface ReflectionDepth {
  n: number;
  why: string;
  skepticized: string;
  turn: number;
  at: string;
}

/**
 * .what = one wide record: a fix, its kind, the seat that lands it, and its turn
 */
export interface ReflectionWide {
  k: number;
  fix: string;
  kind: 'solid' | 'fluid';
  owner: string;
  turn: number;
  at: string;
}

/**
 * .what = a seven-deep, seven-wide reflection on one correction
 * .why = the persisted record the verbs append to and the Stop hook reads; one json per slug
 * .note = `file` is null until the caller names the reflection md (at open or at close);
 *         `closedAt` is null while the reflection is open
 */
export interface Reflection {
  slug: string;
  about: string;
  file: string | null;
  openedAt: string;
  openedTurn: number;
  stalls: number;
  depths: ReflectionDepth[];
  wides: ReflectionWide[];
  closedAt: string | null;
}
