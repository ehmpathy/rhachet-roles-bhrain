import * as path from 'path';

import type {
  Occurrence,
  OccurrenceReplies,
  OccurrenceReport,
  OccurrenceTally,
} from '@src/domain.objects/Reflector/OccurrenceReport';
import { asLeavesCapped } from '@src/domain.operations/reflect/tokens/asLeavesCapped';
import { asSubagentParentUuid } from '@src/domain.operations/transcript/asSubagentParentUuid';
import { asTreeBranchMarkers } from '@src/infra/cli/asTreeBranchMarkers';
import { asCountedNoun } from '@src/utils/asCountedNoun';
import { asCountHuman } from '@src/utils/asCountHuman';
import { compareStrings } from '@src/utils/compareStrings';

import { asTextRedacted } from './asTextRedacted';
import { asTreeLabelOfProject } from './asTreeLabelOfProject';

/**
 * .what = a count beside a noun that agrees with it, with thousands separators
 * .why = a reader sees `1 turn`, never `1 turns`; one render keeps every row in step
 */
const asNounCounted = (input: {
  count: number;
  one: string;
  many: string;
}): string =>
  asCountedNoun(input, { figure: (count) => asCountHuman({ of: count }) });

/**
 * .what = how many trees, and how many examples per pattern, the tree shows
 * .why = the rest is named as a count; a corpus list would bury the report
 */
const TREE_CAP = 15;
const EXAMPLE_CAP = 5;

/**
 * .what = how many uncaught replied turns the tree lists
 * .why = each one is a gap a reader judges by eye; more than a screen buries the report
 */
const UNCAUGHT_CAP = 200;

/**
 * .what = renders an occurrence report as the owl vibe line, then one tree
 * .why = every stdout a human reads is a vibe line, then a tree; each fact is a leaf
 *
 * .note = every string read from a transcript passes through `asTextRedacted` first, so a
 *         ref copied from this output carries no personal info of the human
 */
export const formatOccurrenceTree = (input: {
  report: OccurrenceReport;
  home: string;
  names: string[];
}): string => {
  const { report } = input;
  const redact = (text: string): string =>
    asTextRedacted({ text, home: input.home, names: input.names });
  const sections: string[][] = [
    asCorpusSection({ report }),
    asPatternsSection({ report }),
    ...(report.trees.length > 1 ? [asTreesSection({ report, redact })] : []),
    ...(report.occurrences.length > 0
      ? [asExamplesSection({ report, home: input.home, redact })]
      : []),
    ...(report.replies
      ? [
          asRepliesSection({
            replies: report.replies,
            home: input.home,
            redact,
          }),
        ]
      : []),
    ...(report.skipped.length > 0
      ? [asSkippedSection({ report, redact })]
      : []),
  ];
  return [
    '🦉 the pond shows what the current carried',
    '',
    '🌕 reflect.on.patterns',
    ...asBranches({ sections, indent: '   ' }),
    '',
  ].join('\n');
};

/**
 * .what = joins sections into branches of one root, a `│` spacer between them
 * .why = a blank line never parts a tree; a spacer does
 */
const asBranches = (input: {
  sections: string[][];
  indent: string;
}): string[] =>
  input.sections.flatMap((section, index) => {
    const isLast = index === input.sections.length - 1;
    const { elbow, stem } = asTreeBranchMarkers({ isLast });
    const [head, ...rest] = section;
    return [
      `${input.indent}${elbow} ${head}`,
      ...rest.map((line) => `${input.indent}${stem}${line}`),
      ...(isLast ? [] : [`${input.indent}│`]),
    ];
  });

/**
 * .what = a label line with its leaves beneath it
 */
const asNode = (input: { label: string; leaves: string[][] }): string[] => [
  input.label,
  ...input.leaves.flatMap((leaf, index) => {
    const isLast = index === input.leaves.length - 1;
    const { elbow, stem } = asTreeBranchMarkers({ isLast });
    const [head, ...rest] = leaf;
    return [`${elbow} ${head}`, ...rest.map((line) => `${stem}${line}`)];
  }),
];

/**
 * .what = the corpus: what was read, where it lives, and what the read cost
 * .why = a rate means naught without its denominator, and a reader who sees where the read
 *        looked can see where it did not
 */
const asCorpusSection = (input: { report: OccurrenceReport }): string[] => {
  const { corpus } = input.report;
  return asNode({
    label: 'corpus',
    leaves: [
      [
        `transcripts = ${asCountHuman({ of: corpus.transcripts })}, with ${asNounCounted({ count: corpus.subagents, one: 'subagent', many: 'subagents' })}`,
      ],
      [`turns = ${asCountHuman({ of: input.report.turns })}`],
      asNode({
        label: 'where',
        leaves: corpus.places.map((row) => [
          `${PLACE_LABEL[row.place]} = ${asNounCounted({ count: row.transcripts, one: 'transcript', many: 'transcripts' })}, in ${asNounCounted({ count: row.dirs, one: 'root', many: 'roots' })}`,
        ]),
      }),
      [
        `copies = ${asNounCounted({ count: corpus.copies, one: 'session found twice', many: 'sessions found twice' })}; each shared turn counted once`,
      ],
      asNode({
        label: `read = ${asMegabytes({ bytes: corpus.bytes })}, in ${corpus.elapsed.seconds ?? 0}s`,
        leaves: [
          [`lines = ${asCountHuman({ of: corpus.lines.read })}`],
          [
            `parsed = ${asCountHuman({ of: corpus.lines.parsed })} (${asShare({ part: corpus.lines.parsed, whole: corpus.lines.read })}); the rest hold no signal`,
          ],
          [
            `torn = ${asCountHuman({ of: corpus.lines.torn })}, each skipped alone`,
          ],
        ],
      }),
      [
        `skipped = ${asNounCounted({ count: input.report.skipped.length, one: 'file', many: 'files' })}`,
      ],
    ],
  });
};

/**
 * .what = how each place a transcript lives reads in the tree
 */
const PLACE_LABEL: Record<
  OccurrenceReport['corpus']['places'][number]['place'],
  string
> = {
  'projects-root': 'claude projects roots',
  'actor-dir': 'actor dirs in repos and worktrees',
};

/**
 * .what = whose words a pattern read, and which of its matches counted, as one leaf
 * .note = `when` shows only on a tool pattern; a clone or human pattern has no outcome
 */
const asReadRuleOfTally = (input: { tally: OccurrenceTally }): string => {
  const outcome =
    input.tally.saidBy === 'tool' ? `, when ${input.tally.when}` : '';
  return `said by = ${input.tally.saidBy}${outcome}, counts if ${input.tally.countsIf}`;
};

/**
 * .what = each pattern: turns it matched, and how many of those ended right after
 */
const asPatternsSection = (input: { report: OccurrenceReport }): string[] =>
  asNode({
    label: `patterns = ${input.report.tallies.length}`,
    leaves: input.report.tallies.map((tally) =>
      asNode({
        label: `${tally.label} = ${asNounCounted({ count: tally.turns, one: 'turn', many: 'turns' })} (${asShare({ part: tally.turns, whole: input.report.turns })})`,
        leaves: [
          [asReadRuleOfTally({ tally })],
          [
            `then the turn ended = ${asCountHuman({ of: tally.endedTurn })} (${asShare({ part: tally.endedTurn, whole: tally.turns })})`,
          ],
        ],
      }),
    ),
  });

/**
 * .what = each tree's share of turns with any match, most matched first
 * .why = a defect that lives in one kind of route shows only when trees sit side by side
 */
const asTreesSection = (input: {
  report: OccurrenceReport;
  redact: (text: string) => string;
}): string[] =>
  asNode({
    label: `trees = ${asCountHuman({ of: input.report.trees.length })}, most matched first`,
    leaves: asLeavesCapped({ items: input.report.trees, cap: TREE_CAP }).map(
      (row) =>
        typeof row === 'string'
          ? [row]
          : [
              `${input.redact(row.tree)} = ${asCountHuman({ of: row.turnsMatched })} of ${asNounCounted({ count: row.turns, one: 'turn', many: 'turns' })} (${asShare({ part: row.turnsMatched, whole: row.turns })})`,
            ],
    ),
  });

/**
 * .what = a few examples per pattern, those that ended their turn first
 * .why = a count is a claim; an example is the evidence a reader checks it against
 */
const asExamplesSection = (input: {
  report: OccurrenceReport;
  home: string;
  redact: (text: string) => string;
}): string[] =>
  asNode({
    label: 'examples',
    leaves: input.report.tallies
      .filter((tally) => tally.turns > 0)
      .map((tally) => {
        const ofLabel = [
          ...input.report.occurrences.filter(
            (occurrence) => occurrence.label === tally.label,
          ),
        ].sort((a, b) => Number(b.endedTurn) - Number(a.endedTurn));
        return asNode({
          label: tally.label,
          leaves: asLeavesCapped({ items: ofLabel, cap: EXAMPLE_CAP }).map(
            (item) =>
              typeof item === 'string'
                ? [item]
                : asExampleLeaf({
                    occurrence: item,
                    home: input.home,
                    redact: input.redact,
                  }),
          ),
        });
      }),
  });

/**
 * .what = one occurrence as a leaf: its address, then the match and the turn's end
 */
const asExampleLeaf = (input: {
  occurrence: Occurrence;
  home: string;
  redact: (text: string) => string;
}): string[] => {
  const { occurrence } = input;
  return asNode({
    label: input.redact(
      `${asAddress({ file: occurrence.path, home: input.home })} #turn ${occurrence.turn}`,
    ),
    leaves: [
      ...(occurrence.tool ? [[`tool = ${occurrence.tool}`]] : []),
      [`match = ${input.redact(occurrence.head)}`],
      [`then = ${occurrence.endedTurn ? 'the turn ended' : 'it went on'}`],
      [`last words = ${input.redact(occurrence.lastWords ?? '(none)')}`],
    ],
  });
};

/**
 * .what = `<tree>/<session>`, or `<tree>/<session>/<agent>` for a subagent
 * .why = short enough to read, exact enough to find the file again
 */
const asAddress = (input: { file: string; home: string }): string => {
  const parent = asSubagentParentUuid({ path: input.file });
  const projectDir =
    parent === null
      ? path.dirname(input.file)
      : path.dirname(path.dirname(path.dirname(input.file)));
  const tree = asTreeLabelOfProject({ projectDir, home: input.home });
  if (parent !== null)
    return path.join(
      tree,
      parent.slice(0, 8),
      path.basename(input.file, '.jsonl'),
    );
  return path.join(tree, path.basename(input.file, '.jsonl').slice(0, 8));
};

/**
 * .what = how the patterns fared against turns a human reply flagged: caught per label, and
 *         the turns none caught, with their last words and the reply
 * .why = a reply is ground truth; an uncaught turn is the gap a new pattern owes
 */
const asRepliesSection = (input: {
  replies: OccurrenceReplies;
  home: string;
  redact: (text: string) => string;
}): string[] => {
  const { replied } = input.replies;
  const caught = replied.filter((row) => row.labels.length > 0);
  const uncaught = replied.filter((row) => row.labels.length === 0);

  // a turn with no words cannot be caught by a prose pattern; the human cut in mid-act
  const uncaughtWorded = uncaught.filter((row) => row.lastWords !== null);
  const uncaughtWordless = uncaught.length - uncaughtWorded.length;
  const labels = [...new Set(caught.flatMap((row) => row.labels))];
  const byLabel = labels
    .map((label) => ({
      label,
      turns: caught.filter((row) => row.labels.includes(label)).length,
    }))
    .sort((a, b) => b.turns - a.turns || compareStrings(a.label, b.label));
  return asNode({
    label: `replies = ${asNounCounted({ count: replied.length, one: 'turn', many: 'turns' })} a human reply flagged`,
    leaves: [
      [`reply patterns = ${input.replies.patterns.length}`],
      asNode({
        label: `caught = ${asCountHuman({ of: caught.length })} (${asShare({ part: caught.length, whole: replied.length })})`,
        leaves: byLabel.map((row) => [
          `${row.label} = ${asCountHuman({ of: row.turns })}`,
        ]),
      }),
      [
        `uncaught, no words at the turn's end = ${asCountHuman({ of: uncaughtWordless })}; the human cut in mid-act`,
      ],
      asNode({
        label: `uncaught, the turn ended in words = ${asCountHuman({ of: uncaughtWorded.length })}`,
        leaves: asLeavesCapped({
          items: uncaughtWorded,
          cap: UNCAUGHT_CAP,
        }).map((item) =>
          typeof item === 'string'
            ? [item]
            : asNode({
                label: input.redact(
                  `${asAddress({ file: item.path, home: input.home })} #turn ${item.turn}`,
                ),
                leaves: [
                  [`last words = ${input.redact(item.lastWords ?? '')}`],
                  [`reply = ${input.redact(item.reply)}`],
                ],
              }),
        ),
      }),
    ],
  });
};

const asSkippedSection = (input: {
  report: OccurrenceReport;
  redact: (text: string) => string;
}): string[] =>
  asNode({
    label: `skipped = ${input.report.skipped.length}`,
    leaves: asLeavesCapped({ items: input.report.skipped, cap: TREE_CAP }).map(
      (item) =>
        typeof item === 'string'
          ? [item]
          : [input.redact(`${item.path}: ${item.cause}`)],
    ),
  });

/**
 * .what = a byte count as whole megabytes
 */
const asMegabytes = (input: { bytes: number }): string =>
  `${asCountHuman({ of: Math.round(input.bytes / 1_000_000) })} MB`;

/**
 * .what = a share as a whole percent; a share of zero items reads `n/a`, never `NaN%`
 */
const asShare = (input: { part: number; whole: number }): string =>
  input.whole === 0
    ? 'n/a'
    : `${Math.round((input.part / input.whole) * 100)}%`;
