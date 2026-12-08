import type { IsoDurationShape } from 'iso-time';

/**
 * .what = whose words a pattern is matched against
 * .why = one phrase means different things from different mouths: "I can't" from the clone
 *        is a give-up, from a tool it is an error message, from the human it is a report
 *
 * .note = `clone` = the assistant's own prose (code, quotes, and inline code cut first) ·
 *         `human` = a prompt the human typed · `tool` = a tool result
 */
export type OccurrenceSpeaker = 'clone' | 'human' | 'tool';

/**
 * .what = which tool results a `tool` pattern reads, by how the call went
 * .why = who spoke and how the call went are two questions; one value for both hid the second
 *
 * .note = `any` = every result · `error` = only a result flagged as an error. a clone or
 *         human pattern reads `any`; its words carry no outcome to filter on
 */
export type OccurrenceOutcome = 'any' | 'error';

/**
 * .what = which matches in a turn count
 * .why = a refusal or an excuse is only a give-up when naught was tried after it
 *
 * .note = `any` = any match in the turn · `last` = only a match that is the turn's last act:
 *         no tool call after it in the same turn
 */
export type OccurrenceCountRule = 'any' | 'last';

/**
 * .what = one pattern to look for: a regex, whose words it reads, and which matches count
 */
export interface OccurrencePattern {
  label: string;
  saidBy: OccurrenceSpeaker;
  when: OccurrenceOutcome;
  countsIf: OccurrenceCountRule;
  regex: RegExp;

  /**
   * why this class of match is unacceptable, and the move that clears it
   * .note = a template entry owes both; an inline `--pattern` names no class, so both are null
   */
  why: string | null;
  cure: string | null;

  /**
   * which stop check owns this class: `solution` (a problem the clone cures by an act) or
   * `charter` (a hand-up the clone clears by a proved limit)
   * .note = a template entry sets it; an inline `--pattern` names no check, so it is null
   */
  answeredBy: 'solution' | 'charter' | null;
}

/**
 * .what = one pattern's match in one turn of one transcript
 * .why = a reader verifies each one by eye, so each carries its address and its words
 *
 * .note = a turn yields at most one occurrence per pattern: its last match there
 */
export interface Occurrence {
  label: string;
  path: string;

  /**
   * the turn's index: turn N opens at the Nth prompt; turn 0 holds what came before it
   */
  turn: number;

  /**
   * the tool whose result matched; null when the match was prose
   */
  tool: string | null;

  /**
   * the matched passage, cut to a head
   */
  head: string;

  /**
   * whether no tool call followed the match in its turn
   */
  endedTurn: boolean;

  /**
   * the turn's last assistant words, cut to a head; null when the turn ended with no text
   */
  lastWords: string | null;
}

/**
 * .what = one pattern's count across the corpus
 * .why = a count alone cannot say whether a match is common; turns matched over turns read,
 *        and how many of those turns ended right after, can
 */
export interface OccurrenceTally {
  label: string;
  saidBy: OccurrenceSpeaker;
  when: OccurrenceOutcome;
  countsIf: OccurrenceCountRule;
  turns: number;
  endedTurn: number;
}

/**
 * .what = the counts for one tree a session ran in
 * .why = a defect that lives in one kind of route shows only when trees are compared
 */
export interface OccurrenceTreeTally {
  /**
   * the tree's label, read from the session's project dir, home stripped
   */
  tree: string;
  turns: number;

  /**
   * turns with at least one occurrence
   */
  turnsMatched: number;
}

/**
 * .what = what a read covered, where it looked, and what the read cost
 * .why = a count means naught without its denominator and its reach
 */
export interface OccurrenceCorpus {
  /**
   * main transcript counts by where they live: a claude projects root, or an actor's
   * config dir inside a repo or worktree
   */
  places: {
    place: 'projects-root' | 'actor-dir';
    dirs: number;
    transcripts: number;
  }[];
  transcripts: number;
  subagents: number;

  /**
   * sessions found as two or more files; a turn they share is counted once
   */
  copies: number;

  /**
   * bytes on disk, and lines: read, parsed (the rest held no signal for these patterns),
   * and torn (unparseable; skipped one by one, never the whole file)
   */
  bytes: number;
  lines: { read: number; parsed: number; torn: number };
  elapsed: IsoDurationShape;
}

/**
 * .what = one turn the human's next prompt answered with a reply pattern, and what caught it
 * .why = a human reply is ground truth for a turn the patterns should have flagged; a turn
 *        none caught is the gap a new pattern owes
 */
export interface OccurrenceReplied {
  path: string;
  turn: number;

  /**
   * the labels that matched the replied turn; empty when none caught it
   */
  labels: string[];

  /**
   * the replied turn's last assistant words, cut to a head
   */
  lastWords: string | null;

  /**
   * the human's next prompt, cut to a head around the reply match
   */
  reply: string;
}

/**
 * .what = how the patterns fared against turns a human reply flagged
 */
export interface OccurrenceReplies {
  /**
   * the reply regexes, as their sources
   */
  patterns: string[];
  replied: OccurrenceReplied[];
}

/**
 * .what = where a set of patterns occurs across a set of transcripts
 * .why = the evidence base for a law: how often a clone says or meets a pattern, where, and
 *        whether it moved on after
 */
export interface OccurrenceReport {
  corpus: OccurrenceCorpus;
  turns: number;
  tallies: OccurrenceTally[];
  trees: OccurrenceTreeTally[];
  occurrences: Occurrence[];

  /**
   * the cross against human replies; null when no reply pattern was given
   */
  replies: OccurrenceReplies | null;

  /**
   * transcripts that could not be read, each with its cause; never dropped in silence
   */
  skipped: { path: string; cause: string }[];
}
