import type { IsoPriceHuman } from 'iso-price';
import type { IsoDateStamp, IsoTimeStamp } from 'iso-time';

import type {
  InstinctAskArgsRecord,
  InstinctAskFaultRecord,
  InstinctAskMetricsRealized,
} from './InstinctAskRecord';

/**
 * .what = the grade of one ask's spend, as review grades a run
 * .why = `metered` holds a measured cost; `refused` never reached the brain, so it cost a true
 *        naught; `unknown` reached it and left no usage, so its cost is neither a figure nor zero
 */
export type InstinctAskGrade = 'metered' | 'refused' | 'unknown';

/**
 * .what = one ask, metered from its log dir: what it was told, what it cost, what it flagged
 * .why = the leaf every breadth of `instinct._.cost` maps over; it reads only measured artifacts,
 *        so no estimate can enter a figure
 */
export interface InstinctAskMeter {
  dir: string;
  mintedAt: IsoTimeStamp;
  on: IsoDateStamp;
  grade: InstinctAskGrade;
  entry: InstinctAskArgsRecord['entry'];
  brain: string | null;
  prefix: InstinctAskArgsRecord['prefix'] | null;
  textChars: number | null;
  tokens: InstinctAskMetricsRealized['tokens'] | null;
  cost: IsoPriceHuman | null;
  ms: number | null;

  /**
   * .what = the concerns the brain returned, or null where no reply was parsed
   */
  flags: number | null;

  /**
   * .what = the recorded contradictions a skipped ask still raised, or null where none skipped
   */
  contradictions: number | null;

  /**
   * .what = an artifact that would not parse, named, or null
   */
  defect: string | null;

  /**
   * .what = the fault the ask died on, or null where it did not fault
   * .why = a dead instinct and a quiet one both flag naught; only this tells them apart
   */
  fault: Omit<InstinctAskFaultRecord, 'entry'> | null;
}
