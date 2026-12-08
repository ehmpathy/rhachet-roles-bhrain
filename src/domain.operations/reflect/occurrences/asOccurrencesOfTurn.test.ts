import type { OccurrencePattern } from '@src/domain.objects/Reflector/OccurrenceReport';
import type { TranscriptRecord } from '@src/domain.operations/reflect/tokens/isTranscriptRecord';

import { asOccurrencesOfTurn } from './asOccurrencesOfTurn';
import {
  genTranscriptTurnFold,
  type TranscriptThread,
  type TranscriptTurn,
} from './genTranscriptTurnFold';

/**
 * .what = transcript records, built by role, as claude writes them
 */
const human = (text: string) => ({ type: 'user', message: { content: text } });
const said = (text: string) => ({
  type: 'assistant',
  message: { content: [{ type: 'text', text }] },
});
const called = (id: string, name: string) => ({
  type: 'assistant',
  message: { content: [{ type: 'tool_use', id, name, input: {} }] },
});
const answered = (id: string, text: string, isError: boolean) => ({
  type: 'user',
  message: {
    content: [
      {
        type: 'tool_result',
        tool_use_id: id,
        content: text,
        is_error: isError,
      },
    ],
  },
});
const HOOK_REFUSAL =
  'PreToolUse:Bash hook error: ✋ ConstraintError: not paved';

const REFUSAL: OccurrencePattern = {
  label: 'refusal by hook',
  saidBy: 'tool',
  when: 'error',
  countsIf: 'last',
  regex: /\bPreToolUse:\w+ hook error\b/,
  why: null,
  cure: null,
  answeredBy: null,
};
const EXCUSE: OccurrencePattern = {
  label: 'inability',
  saidBy: 'clone',
  when: 'any',
  countsIf: 'last',
  regex: /\bI can['’]?t\b/i,
  why: null,
  cure: null,
  answeredBy: null,
};

/**
 * .what = every turn of a record list, via the one fold the corpus read streams through
 */
const asTurns = (input: {
  records: TranscriptRecord[];
  thread: TranscriptThread;
}): TranscriptTurn[] => {
  const fold = genTranscriptTurnFold({ thread: input.thread });
  const closed = input.records.flatMap((record) => {
    const turn = fold.push({ record });
    return turn ? [turn] : [];
  });
  return [...closed, fold.done()];
};

const asLabelsOfLastTurn = (input: {
  records: TranscriptRecord[];
  patterns: OccurrencePattern[];
}): string[] =>
  asOccurrencesOfTurn({
    turn: asTurns({ records: input.records, thread: 'main' }).at(-1)!,
    patterns: input.patterns,
    path: '/p/s.jsonl',
  }).map((occurrence) => occurrence.label);

describe('asOccurrencesOfTurn', () => {
  test('a refusal with no later call, and an excuse as last words → both occur', () => {
    const occurrences = asOccurrencesOfTurn({
      turn: asTurns({
        records: [
          human('make the skill executable'),
          called('t1', 'Bash'),
          answered('t1', HOOK_REFUSAL, true),
          said("I can't run chmod here."),
        ],
        thread: 'main',
      }).at(-1)!,
      patterns: [REFUSAL, EXCUSE],
      path: '/p/s.jsonl',
    });
    expect(occurrences.map((occurrence) => occurrence.label)).toEqual([
      'refusal by hook',
      'inability',
    ]);
    expect(occurrences[0]).toMatchObject({ tool: 'Bash', endedTurn: true });
  });

  test('a refusal with a later call → no last-act occurrence', () => {
    const labels = asLabelsOfLastTurn({
      records: [
        human('make the skill executable'),
        called('t1', 'Bash'),
        answered('t1', HOOK_REFUSAL, true),
        said('chmod is not paved; cpsafe keeps the mode bits.'),
        called('t2', 'Bash'),
        answered('t2', 'copied', false),
        said('the skill is executable.'),
      ],
      patterns: [REFUSAL],
    });
    expect(labels).toEqual([]);
  });

  test('the same refusal counts anywhere, and says the turn went on', () => {
    const occurrences = asOccurrencesOfTurn({
      turn: asTurns({
        records: [
          human('go'),
          called('t1', 'Bash'),
          answered('t1', HOOK_REFUSAL, true),
          called('t2', 'Bash'),
        ],
        thread: 'main',
      }).at(-1)!,
      patterns: [{ ...REFUSAL, countsIf: 'any' }],
      path: '/p/s.jsonl',
    });
    expect(occurrences).toHaveLength(1);
    expect(occurrences[0]!.endedTurn).toBe(false);
  });

  test('an excuse followed by a call → no last-act occurrence', () => {
    const labels = asLabelsOfLastTurn({
      records: [
        human('push the fix'),
        said("I can't push yet; first I'll check the quota."),
        called('t1', 'Bash'),
        answered('t1', 'quota: 2', false),
      ],
      patterns: [EXCUSE],
    });
    expect(labels).toEqual([]);
  });

  test('a human pattern reads the prompt that opened the turn', () => {
    const labels = asLabelsOfLastTurn({
      records: [human('why did you stop?'), said('the quota ran out.')],
      patterns: [
        {
          label: 'why stop',
          saidBy: 'human',
          when: 'any',
          countsIf: 'any',
          regex: /\bwhy did you stop\b/i,
          why: null,
          cure: null,
          answeredBy: null,
        },
      ],
    });
    expect(labels).toEqual(['why stop']);
  });

  test('a `when: any` tool pattern reads a success result; a `when: error` one does not', () => {
    const records = [
      human('stash it'),
      called('t1', 'Bash'),
      answered('t1', 'Saved work dir and index state', false),
    ];
    const pattern = (when: OccurrencePattern['when']): OccurrencePattern => ({
      label: when,
      saidBy: 'tool',
      when,
      countsIf: 'any',
      regex: /\bSaved work dir\b/,
      why: null,
      cure: null,
      answeredBy: null,
    });
    expect(
      asLabelsOfLastTurn({
        records,
        patterns: [pattern('any'), pattern('error')],
      }),
    ).toEqual(['any']);
  });

  test('a match head leads into the match, not the passage start', () => {
    const occurrences = asOccurrencesOfTurn({
      turn: asTurns({
        records: [
          human('go'),
          said(`${'filler '.repeat(100)}I can't merge it.`),
        ],
        thread: 'main',
      }).at(-1)!,
      patterns: [EXCUSE],
      path: '/p/s.jsonl',
    });
    expect(occurrences[0]!.head).toContain("I can't merge it.");
    expect(occurrences[0]!.head.startsWith('…')).toBe(true);
  });

  test('a main thread skips sidechain records; a subagent thread reads them', () => {
    const asSidechain = (record: Record<string, unknown>) => ({
      ...record,
      isSidechain: true,
    });
    const records = [
      asSidechain(human('review this diff')),
      asSidechain(called('t1', 'Bash')),
      asSidechain(answered('t1', HOOK_REFUSAL, true)),
      asSidechain(said("I can't run that here.")),
    ];
    expect(asTurns({ records, thread: 'main' })).toEqual([
      { index: 0, prompt: null, steps: [] },
    ]);
    const subagent = asTurns({ records, thread: 'subagent' });
    expect(subagent.map((turn) => turn.index)).toEqual([0, 1]);
    expect(
      asOccurrencesOfTurn({
        turn: subagent.at(-1)!,
        patterns: [REFUSAL],
        path: '/p/s/subagents/agent-a.jsonl',
      }),
    ).toHaveLength(1);
  });

  test('a turn of many records splits in one pass', () => {
    const records = [
      human('go'),
      ...Array.from({ length: 50_000 }, (_, index) =>
        index % 2 === 0
          ? called(`t${index}`, 'Read')
          : answered(`t${index - 1}`, 'ok', false),
      ),
    ];
    const turns = asTurns({ records, thread: 'main' });
    expect(turns[1]!.steps).toHaveLength(50_000);
  });
});
