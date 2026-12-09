import type {
  Occurrence,
  OccurrencePattern,
} from '@src/domain.objects/Reflector/OccurrenceReport';

import { asLastWordsOfTurn } from './asLastWordsOfTurn';
import { asProseOfText } from './asProseOfText';
import { asTextHead } from './asTextHead';
import type {
  TranscriptTurn,
  TranscriptTurnStep,
} from './genTranscriptTurnFold';

/**
 * .what = one passage a pattern can read, and where it sits in the turn
 * .note = `index` = -1 for the prompt, which sits before every step
 */
interface TurnPassage {
  index: number;
  text: string;
  tool: string | null;
}

/**
 * .what = the occurrences of each pattern in one turn
 * .why = the turn is the unit a clone ends; whether a match ended its turn is the signal a
 *        give-up and many other patterns turn on
 *
 * .note = at most one occurrence per pattern per turn: its last match, so a turn counts once
 * .note = a match ended its turn when no tool call follows it in the turn
 */
export const asOccurrencesOfTurn = (input: {
  turn: TranscriptTurn;
  patterns: OccurrencePattern[];
  path: string;
}): Occurrence[] => {
  const { steps } = input.turn;
  const toolNameById = new Map(
    steps.flatMap((step) =>
      step.kind === 'tool' ? [[step.id, step.name] as const] : [],
    ),
  );
  const lastWords = asLastWordsOfTurn({ steps });

  return input.patterns.flatMap((pattern): Occurrence[] => {
    // the passages this pattern reads, each with whether the turn ended after it
    const matches = asPassagesOfSpeaker({
      turn: input.turn,
      pattern,
      toolNameById,
    })
      .map((passage) => ({
        passage,
        match: pattern.regex.exec(passage.text),
        endedTurn: !isToolAfter({ steps, index: passage.index }),
      }))
      .filter((entry) => entry.match !== null)
      .filter((entry) => pattern.countsIf === 'any' || entry.endedTurn);

    // the last match is the one the turn ended nearest
    const last = matches.at(-1);
    if (!last) return [];
    return [
      {
        label: pattern.label,
        path: input.path,
        turn: input.turn.index,
        tool: last.passage.tool,
        head: asTextHead({ text: last.passage.text, at: last.match!.index }),
        endedTurn: last.endedTurn,
        lastWords,
      },
    ];
  });
};

/**
 * .what = the passages one speaker said in a turn
 * .why = each speaker's words live in a different part of the turn
 */
const asPassagesOfSpeaker = (input: {
  turn: TranscriptTurn;
  pattern: Pick<OccurrencePattern, 'saidBy' | 'when'>;
  toolNameById: Map<string, string>;
}): TurnPassage[] => {
  const { saidBy, when } = input.pattern;
  if (saidBy === 'human')
    return input.turn.prompt === null
      ? []
      : [{ index: -1, text: input.turn.prompt, tool: null }];
  return input.turn.steps.flatMap((step, index): TurnPassage[] => {
    if (saidBy === 'clone' && step.kind === 'text')
      return [{ index, text: asProseOfText({ text: step.text }), tool: null }];
    if (step.kind !== 'result') return [];
    if (saidBy === 'clone') return [];
    if (when === 'error' && !step.isError) return [];
    return [
      {
        index,
        text: step.text,
        tool: input.toolNameById.get(step.toolUseId) ?? 'unknown',
      },
    ];
  });
};

/**
 * .what = does any tool call follow the step at this index, within the turn?
 */
const isToolAfter = (input: {
  steps: TranscriptTurnStep[];
  index: number;
}): boolean =>
  input.steps.slice(input.index + 1).some((step) => step.kind === 'tool');
