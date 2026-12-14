import * as fs from 'fs';
import { getDuration, now } from 'iso-time';
import * as os from 'os';
import * as path from 'path';
import * as readline from 'readline';

import type {
  Occurrence,
  OccurrenceCorpus,
  OccurrencePattern,
  OccurrenceReplies,
  OccurrenceReport,
  OccurrenceTally,
  OccurrenceTreeTally,
} from '@src/domain.objects/Reflector/OccurrenceReport';
import { getAllTranscriptPaths } from '@src/domain.operations/reflect/tokens/getAllTranscriptPaths';
import { asSubagentParentUuid } from '@src/domain.operations/transcript/asSubagentParentUuid';
import { getAllSubagentPaths } from '@src/domain.operations/transcript/getAllSubagentPaths';
import { compareStrings } from '@src/utils/compareStrings';

import { asLastWordsOfTurn } from './asLastWordsOfTurn';
import { asOccurrencesOfTurn } from './asOccurrencesOfTurn';
import { asParsedLine } from './asParsedLine';
import { asPoolSettled } from './asPoolSettled';
import { asRecordSlim } from './asRecordSlim';
import { asTextHead } from './asTextHead';
import { asTreeLabelOfProject } from './asTreeLabelOfProject';
import { asTurnKey } from './asTurnKey';
import {
  genTranscriptTurnFold,
  type TranscriptThread,
  type TranscriptTurn,
} from './genTranscriptTurnFold';
import { isPromptOfNudge } from './isPromptOfNudge';
import { isTranscriptLineSkippable } from './isTranscriptLineSkippable';
import { isTranscriptOfRepo } from './isTranscriptOfRepo';

/**
 * .what = how many transcripts are read at once
 * .why = a corpus holds thousands of files; a bound keeps open handles flat while reads overlap
 */
const READ_CONCURRENCY = 8;

/**
 * .what = one transcript file to read, and the thread it holds
 */
interface TranscriptToRead {
  path: string;
  thread: TranscriptThread;

  /**
   * the claude project dir of the session, the same for a main file and its subagents
   */
  projectDir: string;

  /**
   * the session's uuid; a subagent carries its parent's
   */
  session: string;
}

/**
 * .what = one turn's occurrences, keyed so a turn read from two copies of a session counts once
 */
interface TurnVerdict {
  key: string;
  tree: string;
  path: string;
  turn: number;
  occurrences: Occurrence[];
  lastWords: string | null;

  /**
   * the human's next prompt, cut around a reply match; null when no reply pattern matched it
   */
  reply: string | null;
}

/**
 * .what = what one file read yields
 */
interface FileRead {
  bytes: number;
  lines: { read: number; parsed: number; torn: number };
  verdicts: TurnVerdict[];
}

/**
 * .what = where a set of patterns occurs across the transcripts a set of selectors names
 * .why = the evidence base for a law: how often a clone says or meets a pattern, in which
 *        trees, and whether it moved on after
 *
 * .note = each main transcript is read with its subagents: a fork ends turns too
 * .note = a file that cannot be read is skipped with its cause; a torn line is skipped
 *         alone and counted, so one bad line never voids a file
 */
export const getOneOccurrenceReport = async (
  input: {
    selectors: string[];
    patterns: OccurrencePattern[];

    /**
     * regexes a human's next prompt is tested against; a match flags the turn before it.
     * empty = no cross
     */
    replies: RegExp[];
    repo: { org: string; name: string } | null;
    tree: string | null;
    cwd: string;
    env: {
      CLAUDE_CONFIG_DIR: string | null;
      CLAUDE_CODE_SESSION_ID: string | null;
      HOME: string | null;
    };
  },
  context: {
    onProgress: ((progress: { read: number; total: number }) => void) | null;
  },
): Promise<OccurrenceReport> => {
  const since = now();
  const home = input.env.HOME ?? os.homedir();
  const isToolTextRead = input.patterns.some(
    (pattern) => pattern.saidBy === 'tool' && pattern.when === 'any',
  );

  // every main transcript of the repo filter, then each one's subagents beside it
  const { transcripts } = await getAllTranscriptPaths(input);
  const files = getAllFilesToRead({
    transcripts,
    home,
    repo: input.repo,
    tree: input.tree,
  });

  // read every file through a bounded pool; a failed read is one skip
  const reads = await asPoolSettled({
    items: files,
    size: READ_CONCURRENCY,
    each: (file) =>
      getVerdictsOfFile({
        file,
        patterns: input.patterns,
        replies: input.replies,
        home,
        isToolTextRead,
      }),
    onSettle: (read) => {
      context.onProgress?.({ read, total: files.length });
    },
  });
  const read = asReadsFulfilled({ reads });
  const skipped = asReadsSkipped({ reads });

  // a turn read from two copies of one session counts once; a copy that saw the reply wins
  const verdicts = asVerdictsUnique({ read });
  const occurrences = verdicts.flatMap((verdict) => verdict.occurrences);

  return {
    corpus: asCorpus({
      read,
      elapsed: getDuration({
        of: { range: { since, until: now() } },
        as: 'seconds',
      }),
    }),
    turns: verdicts.length,
    tallies: asTallies({ patterns: input.patterns, occurrences }),
    trees: asTreeTallies({ verdicts }),
    occurrences,
    replies: asReplies({ replies: input.replies, verdicts }),
    skipped,
  };
};

/**
 * .what = every file to read: each main transcript of the repo filter, then its subagents
 * .why = a fork ends turns too, so each main transcript is read with its subagents
 */
const getAllFilesToRead = (input: {
  transcripts: { path: string }[];
  home: string;
  repo: { org: string; name: string } | null;
  tree: string | null;
}): TranscriptToRead[] =>
  input.transcripts
    .map((transcript) => asTranscriptToRead({ path: transcript.path }))
    .filter(
      (file) =>
        input.repo === null ||
        isTranscriptOfRepo({
          projectDir: file.projectDir,
          home: input.home,
          repo: input.repo,
          tree: input.tree,
        }),
    )
    .flatMap((file) => [file, ...asSubagentFilesOfFile({ file })]);

/**
 * .what = the subagent files that sit beside a main transcript; none for a subagent
 */
const asSubagentFilesOfFile = (input: {
  file: TranscriptToRead;
}): TranscriptToRead[] =>
  input.file.thread === 'main'
    ? getAllSubagentPaths({ path: input.file.path }).map((subagent) => ({
        ...input.file,
        path: subagent,
        thread: 'subagent' as const,
      }))
    : [];

/**
 * .what = the reads that settled, each with the file it came from
 */
const asReadsFulfilled = (input: {
  reads: { item: TranscriptToRead; result: PromiseSettledResult<FileRead> }[];
}): { file: TranscriptToRead; value: FileRead }[] =>
  input.reads.flatMap((settled) =>
    settled.result.status === 'fulfilled'
      ? [{ file: settled.item, value: settled.result.value }]
      : [],
  );

/**
 * .what = the reads that faulted, each with its path and cause
 */
const asReadsSkipped = (input: {
  reads: { item: TranscriptToRead; result: PromiseSettledResult<FileRead> }[];
}): { path: string; cause: string }[] =>
  input.reads.flatMap((settled) =>
    settled.result.status === 'rejected'
      ? [
          {
            path: settled.item.path,
            cause: asCause({ error: settled.result.reason }),
          },
        ]
      : [],
  );

/**
 * .what = the verdicts of every read, one per turn key
 * .why = a turn read from two copies of one session counts once; a copy that saw the reply wins
 */
const asVerdictsUnique = (input: {
  read: { value: FileRead }[];
}): TurnVerdict[] => [
  ...new Map(
    input.read
      .flatMap((entry) => entry.value.verdicts)
      .sort((a, b) => Number(a.reply !== null) - Number(b.reply !== null))
      .map((verdict) => [verdict.key, verdict] as const),
  ).values(),
];

/**
 * .what = the key a file's turns carry; a subagent keys under its parent session
 */
const asSessionKeyOfFile = (input: { file: TranscriptToRead }): string =>
  input.file.thread === 'main'
    ? input.file.session
    : `${input.file.session}/${path.basename(input.file.path, '.jsonl')}`;

/**
 * .what = every turn a human reply flagged, with the labels that caught it
 * .why = a reply is ground truth the patterns are graded against; null when none was asked
 */
const asReplies = (input: {
  replies: RegExp[];
  verdicts: TurnVerdict[];
}): OccurrenceReplies | null => {
  if (input.replies.length === 0) return null;
  return {
    patterns: input.replies.map((regex) => regex.source),
    replied: input.verdicts.flatMap((verdict) =>
      verdict.reply === null
        ? []
        : [
            {
              path: verdict.path,
              turn: verdict.turn,
              labels: verdict.occurrences.map((occurrence) => occurrence.label),
              lastWords: verdict.lastWords,
              reply: verdict.reply,
            },
          ],
    ),
  };
};

/**
 * .what = one transcript's turn verdicts, streamed from disk
 * .why = a transcript may weigh gigabytes; each line is tested before it is parsed, and
 *        each turn is judged the moment it closes, so a read holds one turn, never a file
 */
const getVerdictsOfFile = async (input: {
  file: TranscriptToRead;
  patterns: OccurrencePattern[];
  replies: RegExp[];
  home: string;
  isToolTextRead: boolean;
}): Promise<FileRead> => {
  const { file } = input;
  const { size } = await fs.promises.stat(file.path);
  const fold = genTranscriptTurnFold({ thread: file.thread });
  const sessionKey = asSessionKeyOfFile({ file });
  const tree = asTreeLabelOfProject({
    projectDir: file.projectDir,
    home: input.home,
  });

  // .note = deliberate mutation: the counts and the verdicts are private to this read
  const lines = { read: 0, parsed: 0, torn: 0 };
  const verdicts: TurnVerdict[] = [];
  const judge = (turn: TranscriptTurn): void => {
    // a reply in this turn's prompt flags the turn before it; only a human answers a main turn
    const reply =
      file.thread === 'main'
        ? asReplyOfPrompt({ prompt: turn.prompt, replies: input.replies })
        : null;
    const prior = verdicts.at(-1);
    if (reply !== null && prior)
      verdicts[verdicts.length - 1] = { ...prior, reply };

    verdicts.push({
      key: asTurnKey({ sessionKey, turn }),
      tree,
      path: file.path,
      turn: turn.index,
      occurrences: asOccurrencesOfTurn({
        turn,
        patterns: input.patterns,
        path: file.path,
      }),
      lastWords: asLastWordsOfTurn({ steps: turn.steps }),
      reply: null,
    });
  };

  const reader = readline.createInterface({
    input: fs.createReadStream(file.path, 'utf8'),
    crlfDelay: Infinity,
  });
  for await (const line of reader) {
    lines.read += 1;
    if (line.trim() === '') continue;
    if (
      isTranscriptLineSkippable({ line, isToolTextRead: input.isToolTextRead })
    )
      continue;
    const record = asParsedLine({ line });
    if (record === 'torn') {
      lines.torn += 1;
      continue;
    }
    lines.parsed += 1;
    if (record === null) continue;
    const closed = fold.push({ record: asRecordSlim({ record }) });
    if (closed) judge(closed);
  }
  judge(fold.done());

  return { bytes: size, lines, verdicts };
};

/**
 * .what = a prompt cut around its first reply match; null when no reply regex matched it
 */
const asReplyOfPrompt = (input: {
  prompt: string | null;
  replies: RegExp[];
}): string | null => {
  const { prompt } = input;
  if (prompt === null) return null;
  if (isPromptOfNudge({ prompt })) return null;
  const match = input.replies
    .map((regex) => regex.exec(prompt))
    .find((found) => found !== null);
  return match ? asTextHead({ text: prompt, at: match.index }) : null;
};

/**
 * .what = a transcript path as a file to read: its thread, project dir, and session
 * .why = a selector may name a subagent file directly; it is read as the subagent it is
 */
const asTranscriptToRead = (input: { path: string }): TranscriptToRead => {
  const parent = asSubagentParentUuid({ path: input.path });
  if (parent === null)
    return {
      path: input.path,
      thread: 'main',
      projectDir: path.dirname(input.path),
      session: path.basename(input.path, '.jsonl'),
    };
  return {
    path: input.path,
    thread: 'subagent',
    projectDir: path.dirname(path.dirname(path.dirname(input.path))),
    session: parent,
  };
};

/**
 * .what = what the read covered: where, how much, and how long
 */
const asCorpus = (input: {
  read: { file: TranscriptToRead; value: FileRead }[];
  elapsed: OccurrenceCorpus['elapsed'];
}): OccurrenceCorpus => {
  const mains = input.read.filter((entry) => entry.file.thread === 'main');
  // .note = deliberate mutation: one map, private to this count
  const filesBySession = new Map<string, number>();
  mains.forEach((entry) =>
    filesBySession.set(
      entry.file.session,
      (filesBySession.get(entry.file.session) ?? 0) + 1,
    ),
  );
  const places = (['projects-root', 'actor-dir'] as const).map((place) => {
    const ofPlace = mains.filter(
      (entry) => asPlaceOfPath({ path: entry.file.path }) === place,
    );
    return {
      place,
      dirs: new Set(ofPlace.map((entry) => path.dirname(entry.file.projectDir)))
        .size,
      transcripts: ofPlace.length,
    };
  });
  const sum = (of: (value: FileRead) => number): number =>
    input.read.reduce((total, entry) => total + of(entry.value), 0);
  return {
    places,
    transcripts: mains.length,
    subagents: input.read.length - mains.length,
    copies: [...filesBySession.values()].filter((count) => count > 1).length,
    bytes: sum((value) => value.bytes),
    lines: {
      read: sum((value) => value.lines.read),
      parsed: sum((value) => value.lines.parsed),
      torn: sum((value) => value.lines.torn),
    },
    elapsed: input.elapsed,
  };
};

/**
 * .what = whether a transcript sits in an actor's config dir or a projects root
 */
const asPlaceOfPath = (input: {
  path: string;
}): OccurrenceCorpus['places'][number]['place'] =>
  input.path.includes(`${path.sep}.agent${path.sep}.actors${path.sep}`)
    ? 'actor-dir'
    : 'projects-root';

/**
 * .what = each pattern's count, in the order the patterns were given
 */
const asTallies = (input: {
  patterns: OccurrencePattern[];
  occurrences: Occurrence[];
}): OccurrenceTally[] =>
  input.patterns.map((pattern) => {
    const ofLabel = input.occurrences.filter(
      (occurrence) => occurrence.label === pattern.label,
    );
    return {
      label: pattern.label,
      saidBy: pattern.saidBy,
      when: pattern.when,
      countsIf: pattern.countsIf,
      turns: ofLabel.length,
      endedTurn: ofLabel.filter((occurrence) => occurrence.endedTurn).length,
    };
  });

/**
 * .what = each tree's turns and turns matched, most matched first
 */
const asTreeTallies = (input: {
  verdicts: TurnVerdict[];
}): OccurrenceTreeTally[] => {
  // .note = deliberate mutation: one map, private to this fold; a copy per turn is quadratic
  const byTree = new Map<string, { turns: number; turnsMatched: number }>();
  input.verdicts.forEach((verdict) => {
    const prior = byTree.get(verdict.tree) ?? { turns: 0, turnsMatched: 0 };
    byTree.set(verdict.tree, {
      turns: prior.turns + 1,
      turnsMatched:
        prior.turnsMatched + (verdict.occurrences.length > 0 ? 1 : 0),
    });
  });
  return [...byTree.entries()]
    .map(([tree, counts]) => ({ tree, ...counts }))
    .sort(
      (a, b) =>
        b.turnsMatched - a.turnsMatched || compareStrings(a.tree, b.tree),
    );
};

/**
 * .what = the one-line cause of a failed read
 * .why = a skip names why, so a human can tell a torn file from a denied one
 */
const asCause = (input: { error: unknown }): string => {
  if (input.error instanceof Error) return input.error.message.split('\n')[0]!;
  return String(input.error);
};
