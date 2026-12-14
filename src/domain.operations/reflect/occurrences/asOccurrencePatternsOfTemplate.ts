import { BadRequestError } from 'helpful-errors';

import type {
  OccurrenceCountRule,
  OccurrenceOutcome,
  OccurrencePattern,
  OccurrenceSpeaker,
} from '@src/domain.objects/Reflector/OccurrenceReport';

// eslint-disable-next-line @typescript-eslint/no-require-imports
const yaml = require('js-yaml');

const SPEAKERS: OccurrenceSpeaker[] = ['clone', 'human', 'tool'];
const OUTCOMES: OccurrenceOutcome[] = ['any', 'error'];
const COUNT_RULES: OccurrenceCountRule[] = ['any', 'last'];
const ANSWERED_BY: NonNullable<OccurrencePattern['answeredBy']>[] = [
  'solution',
  'charter',
];

/**
 * .what = the closed-set value of one template field, or a halt that names entry and field
 */
const asOneOfField = <TValue extends string>(input: {
  value: unknown;
  options: TValue[];
  field: string;
  entry: number;
  path: string;
}): TValue => {
  const found = input.options.find((option) => option === input.value);
  if (!found)
    throw new BadRequestError(
      `template entry ${input.entry} has a bad \`${input.field}\``,
      {
        path: input.path,
        value: input.value,
        options: input.options,
        hint: `set \`${input.field}\` to one of: ${input.options.join(', ')}`,
      },
    );
  return found;
};

/**
 * .what = whether a value is a plain record of string keys
 */
const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/**
 * .what = one template entry as a pattern, or a halt that names the entry and the fix
 */
const asPatternOfEntry = (input: {
  entry: unknown;
  index: number;
  path: string;
}): OccurrencePattern => {
  const entry = input.index + 1;
  if (!isRecord(input.entry))
    throw new BadRequestError(`template entry ${entry} is not a map`, {
      path: input.path,
      hint: 'each entry holds label, said-by, counts-if, regex, why, cure, and for a tool, when',
    });
  const { label, regex } = input.entry;
  if (typeof label !== 'string' || label.length === 0)
    throw new BadRequestError(`template entry ${entry} lacks a \`label\``, {
      path: input.path,
      hint: 'give each entry a label: the row name in a report',
    });
  if (typeof regex !== 'string' || regex.length === 0)
    throw new BadRequestError(`template entry ${entry} lacks a \`regex\``, {
      path: input.path,
      label,
      hint: "single-quote the regex, e.g. regex: '\\bblocked on\\b'",
    });
  const saidBy = asOneOfField({
    value: input.entry['said-by'],
    options: SPEAKERS,
    field: 'said-by',
    entry,
    path: input.path,
  });

  // `when` filters tool results by how the call went; absent = every result
  const when = asOneOfField({
    value: input.entry.when ?? 'any',
    options: OUTCOMES,
    field: 'when',
    entry,
    path: input.path,
  });
  if (when === 'error' && saidBy !== 'tool')
    throw new BadRequestError(
      `template entry ${entry} sets \`when: error\` on a ${saidBy} pattern`,
      {
        path: input.path,
        label,
        hint: 'only a tool result has an outcome; drop `when`, or set `said-by: tool`',
      },
    );

  return {
    label,
    saidBy,
    when,
    countsIf: asOneOfField({
      value: input.entry['counts-if'],
      options: COUNT_RULES,
      field: 'counts-if',
      entry,
      path: input.path,
    }),
    regex: asRegexOfEntry({ source: regex, label, path: input.path }),
    why: asProseOfEntry({
      value: input.entry.why,
      field: 'why',
      label,
      path: input.path,
    }),
    cure: asProseOfEntry({
      value: input.entry.cure,
      field: 'cure',
      label,
      path: input.path,
    }),
    answeredBy:
      input.entry['answered-by'] === undefined
        ? null
        : asOneOfField({
            value: input.entry['answered-by'],
            options: ANSWERED_BY,
            field: 'answered-by',
            entry,
            path: input.path,
          }),
  };
};

/**
 * .what = an entry's why or cure, trimmed, or a halt that names the entry
 * .why = a refusal that names a class owes the reader why it is refused and what clears it;
 *        an entry with neither would refuse with no way out
 */
const asProseOfEntry = (input: {
  value: unknown;
  field: 'why' | 'cure';
  label: string;
  path: string;
}): string => {
  if (typeof input.value !== 'string' || input.value.trim().length === 0)
    throw new BadRequestError(
      `template entry "${input.label}" lacks a \`${input.field}\``,
      {
        path: input.path,
        hint:
          input.field === 'why'
            ? 'add `why:` — why this class of excuse is unacceptable'
            : 'add `cure:` — the act the excuse withheld, as a duty, never a method (rule.forbid.overfit-cures)',
      },
    );
  return input.value.trim();
};

/**
 * .what = an entry's regex compiled case-blind, or a halt that names the entry
 */
const asRegexOfEntry = (input: {
  source: string;
  label: string;
  path: string;
}): RegExp => {
  try {
    return new RegExp(input.source, 'i');
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error;
    throw new BadRequestError(
      `template entry "${input.label}" has a bad regex`,
      {
        path: input.path,
        regex: input.source,
        why: error.message,
        hint: "single-quote the regex in yaml; a quote inside is doubled ('')",
      },
    );
  }
};

/**
 * .what = the patterns a template file declares, from its yaml text
 * .why = patterns live in a file a role ships and extends, never in the reflection itself;
 *        a slip in the file halts with the entry and the fix, never reads as an empty set
 */
export const asOccurrencePatternsOfTemplate = (input: {
  text: string;
  path: string;
}): OccurrencePattern[] => {
  const parsed = ((): unknown => {
    try {
      return yaml.load(input.text);
    } catch (error) {
      if (!(error instanceof yaml.YAMLException)) throw error;
      throw new BadRequestError('template is not valid yaml', {
        path: input.path,
        why: error instanceof Error ? error.message : String(error),
        hint: 'the template is a yaml list of entries; see the achiever excuses.of.abdication template',
      });
    }
  })();
  if (!Array.isArray(parsed) || parsed.length === 0)
    throw new BadRequestError('template holds no entries', {
      path: input.path,
      hint: 'the template is a yaml list; each entry holds label, said-by, counts-if, regex, why, cure',
    });
  return parsed.map((entry, index) =>
    asPatternOfEntry({ entry, index, path: input.path }),
  );
};
