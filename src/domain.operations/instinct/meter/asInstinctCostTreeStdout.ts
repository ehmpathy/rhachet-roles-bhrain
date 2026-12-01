import { asDidYouKnowLines } from '@src/domain.operations/asDidYouKnowLines';

import {
  asInstinctCostBuckets,
  type InstinctCostAxis,
} from './asInstinctCostBuckets';
import { asInstinctCostLocus } from './asInstinctCostLocus';
import { asInstinctCostTokensShown } from './asInstinctCostTokensShown';
import { asInstinctCostTotals } from './asInstinctCostTotals';
import { INSTINCT_COST_FIGURE as FIGURE } from './INSTINCT_COST_FIGURE';
import type { InstinctAskMeter } from './InstinctAskMeter';

/**
 * .what = one branch of the root: its label, then its leaves one level down
 * .why = depth means ownership (rule.forbid.treestruct-indented-text-as-children); each section
 *        draws its own trunk, so no glyph is placed by hand per line
 */
const asSection = (input: {
  label: string;
  leaves: string[];
  isLast: boolean;
}): string[] => {
  const trunk = input.isLast ? '   ' : '│  ';
  return [
    `   ${input.isLast ? '└─' : '├─'} ${input.label}`,
    ...input.leaves.map(
      (leaf, index) =>
        `   ${trunk}${index === input.leaves.length - 1 ? '└─' : '├─'} ${leaf}`,
    ),
  ];
};

/**
 * .what = the axes a rollup shows, in order
 */
const AXES_OF_ROLLUP: Array<Exclude<InstinctCostAxis, 'on'>> = [
  'slug',
  'nudge',
  'role',
  'brain',
];

/**
 * .what = the treestruct stdout of `instinct._.cost --of tree`
 * .why = both levers at the tree breadth, each with its trend by day and its locus, every ask
 *        graded, and a row per slug, nudge, role, and brain
 *        (rule.require.report-both-cost-levers-with-trend-and-locus)
 */
export const asInstinctCostTreeStdout = (input: {
  asks: InstinctAskMeter[];
  trailShown: string;
}): string => {
  // no trail: a tree that never asked
  if (input.asks.length === 0)
    return [
      '🦉 stillness',
      '',
      '🫧 instinct._.cost --of tree',
      `   ├─ trail: ${input.trailShown}`,
      '   └─ asks: 0 (no instinct has asked in this tree)',
      ...asDidYouKnowLines({
        // one row: the label and its command stay together, never split into two peers
        rows: [
          'enable an instinct with: rhx instinct.of --role skeptic set --as enabled',
        ],
      }),
      '',
    ].join('\n');

  const totals = asInstinctCostTotals({ asks: input.asks });
  const locus = asInstinctCostLocus({ asks: input.asks, top: 5 });
  const sections = [
    {
      label: 'spend',
      leaves: [
        `cash: ${FIGURE.cash({ value: totals.cash })}`,
        `tokens: ${asInstinctCostTokensShown({ tokens: totals.tokens })}`,
        `ms: ${FIGURE.count({ value: totals.ms })}`,
      ],
    },
    {
      label: 'yield',
      leaves: [
        `flags: ${totals.flags}, ${FIGURE.mean({ value: totals.flagsPerAsk })} an ask`,
        `skipped by the prefilter: ${totals.refused}, at no cost; ${totals.contradictions} recorded contradiction${totals.contradictions === 1 ? '' : 's'} still raised`,
      ],
    },
    {
      label: 'levers',
      leaves: [
        `input: ${FIGURE.chars({ value: totals.inputCharsPerAsk })} chars an ask`,
        `cache: ${FIGURE.percent({ value: totals.cacheRate })} of input tokens read`,
      ],
    },
    {
      label: 'trend by day',
      leaves: asInstinctCostBuckets({ asks: input.asks, axis: 'on' }).map(
        (bucket) => `${bucket.key}: ${FIGURE.row({ totals: bucket.totals })}`,
      ),
    },
    {
      label: 'locus of input chars',
      leaves: [
        ...locus.rows.map(
          (row) =>
            `${row.source}: ${FIGURE.count({ value: row.chars })} · ${FIGURE.percent({ value: row.share })}`,
        ),
        ...(locus.rest
          ? [
              `+ ${locus.rest.sources} more: ${FIGURE.count({ value: locus.rest.chars })} · ${FIGURE.percent({ value: locus.rest.share })}`,
            ]
          : []),
      ],
    },
    ...AXES_OF_ROLLUP.map((axis) => ({
      label: `by ${axis}`,
      leaves: asInstinctCostBuckets({ asks: input.asks, axis }).map(
        (bucket) => `${bucket.key}: ${FIGURE.row({ totals: bucket.totals })}`,
      ),
    })),
  ];

  // an unknown ask is named, so its absence from the spend is never read as free
  const caveat =
    totals.unknown > 0
      ? [
          '',
          `🟡 ${totals.unknown} ask${totals.unknown === 1 ? '' : 's'} reached a brain and left no usage; ${totals.unknown === 1 ? 'its' : 'their'} spend is unknown, not $0`,
        ]
      : [];

  return [
    '🦉 so it is',
    '',
    '🫧 instinct._.cost --of tree',
    `   ├─ trail: ${input.trailShown}`,
    `   ├─ asks: ${totals.asks} (${totals.metered} metered, ${totals.refused} refused, ${totals.unknown} unknown)`,
    ...sections.flatMap((section, index) =>
      asSection({ ...section, isLast: index === sections.length - 1 }),
    ),
    ...caveat,
    '',
  ].join('\n');
};
