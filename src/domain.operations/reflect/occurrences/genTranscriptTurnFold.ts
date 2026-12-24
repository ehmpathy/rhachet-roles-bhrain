import {
  isTranscriptRecord,
  type TranscriptRecord,
} from '@src/domain.operations/reflect/tokens/isTranscriptRecord';
import { isHumanTurn } from '@src/domain.operations/transcript/isHumanTurn';

/**
 * .what = one step of an assistant turn, in the order it happened
 * .why = a give-up is a question of order — what came after a refusal — so a turn is kept
 *        as a sequence, never as a bag of counts
 */
export type TranscriptTurnStep =
  | { kind: 'text'; text: string }
  | { kind: 'tool'; id: string; name: string; input: string }
  | { kind: 'result'; toolUseId: string; text: string; isError: boolean };

/**
 * .what = one turn: a prompt, then every assistant step until the next prompt
 * .why = the turn is the unit a clone ends; a give-up is how it ended
 */
export interface TranscriptTurn {
  index: number;

  /**
   * the prompt that opened the turn; null for turn 0, which no prompt opened
   */
  prompt: string | null;
  steps: TranscriptTurnStep[];
}

/**
 * .what = which thread a transcript holds
 * .why = a main thread's turn opens at a human prompt; a subagent's opens at its parent's
 *        prompt, and every record of a subagent file is marked `isSidechain`
 */
export type TranscriptThread = 'main' | 'subagent';

/**
 * .what = a fold that splits records into turns as they stream, one record at a time
 * .why = a corpus holds thousands of files, some with turns of thousands of records; a fold
 *        appends in place, so a split costs one pass and holds one open turn, never a file
 *
 * .note = `push` returns the turn a record closed, or null; `done` returns the last turn
 * .note = steps before the first prompt (a resumed session's tail) form turn 0
 * .note = in a main thread, a subagent's records (`isSidechain`) and a hook's replay
 *         (`isMeta`) are skipped: neither is the clone's own move
 * .note = deliberate mutation: the open turn is private to the closure, and each turn is
 *         handed out only once it closes, never touched again
 */
export const genTranscriptTurnFold = (input: {
  thread: TranscriptThread;
}): {
  push: (pushed: { record: TranscriptRecord }) => TranscriptTurn | null;
  done: () => TranscriptTurn;
} => {
  let open: TranscriptTurn = { index: 0, prompt: null, steps: [] };

  const push = (pushed: {
    record: TranscriptRecord;
  }): TranscriptTurn | null => {
    const { record } = pushed;

    // a prompt closes the open turn and opens the next
    if (isPromptOfThread({ record, thread: input.thread })) {
      const closed = open;
      open = {
        index: closed.index + 1,
        prompt: asPromptText({ record }),
        steps: [],
      };
      return closed;
    }

    // a subagent record (in a main thread) or a hook replay is not the clone's own move
    if (input.thread === 'main' && record.isSidechain === true) return null;
    if (record.isMeta === true) return null;

    // all else appends its steps to the open turn
    open.steps.push(...asStepsOfRecord({ record }));
    return null;
  };

  return { push, done: () => open };
};

/**
 * .what = does this record open a turn in this thread?
 * .why = `isHumanTurn` is the one rule for who spoke; a subagent file marks every record
 *        `isSidechain`, so its prompts are read past that mark
 */
const isPromptOfThread = (input: {
  record: TranscriptRecord;
  thread: TranscriptThread;
}): boolean =>
  input.thread === 'main'
    ? isHumanTurn(input.record)
    : isHumanTurn({ ...input.record, isSidechain: false });

/**
 * .what = the text of a prompt record, whether it arrived as a string or as text blocks
 */
const asPromptText = (input: { record: TranscriptRecord }): string => {
  const message = input.record.message;
  const content = isTranscriptRecord(message) ? message.content : null;
  return asResultText({ content });
};

/**
 * .what = the steps one record holds: assistant text and tool calls, or tool results
 * .why = a record carries a content array of blocks; each block of interest is one step
 */
const asStepsOfRecord = (input: {
  record: TranscriptRecord;
}): TranscriptTurnStep[] => {
  const message = input.record.message;
  const content = isTranscriptRecord(message) ? message.content : null;
  if (!Array.isArray(content)) return [];

  // a harness notice (a usage limit, an api fault) is written as an assistant record of the
  // `<synthetic>` model; the clone never said it
  if (input.record.type === 'assistant' && isNoticeOfHarness({ message }))
    return [];

  // an assistant record holds text and tool calls
  if (input.record.type === 'assistant')
    return content.flatMap((block): TranscriptTurnStep[] => {
      if (block?.type === 'text' && typeof block.text === 'string')
        return [{ kind: 'text', text: block.text }];
      if (block?.type === 'tool_use')
        return [
          {
            kind: 'tool',
            id: String(block.id ?? ''),
            name: String(block.name ?? ''),
            input: asToolInputText({ input: block.input }),
          },
        ];
      return [];
    });

  // a user record that is not a prompt holds tool results
  if (input.record.type === 'user')
    return content.flatMap((block): TranscriptTurnStep[] => {
      if (block?.type !== 'tool_result') return [];
      return [
        {
          kind: 'result',
          toolUseId: String(block.tool_use_id ?? ''),
          text: asResultText({ content: block.content }),
          isError: block.is_error === true,
        },
      ];
    });

  return [];
};

/**
 * .what = a tool call's input as one text: the string a slim copy holds, or a raw input as json
 * .why = a stop check asks whether a call named a command or a path; one text answers both
 */
const asToolInputText = (input: { input: unknown }): string => {
  if (typeof input.input === 'string') return input.input;
  if (input.input === undefined || input.input === null) return '';
  return JSON.stringify(input.input);
};

/**
 * .what = is this assistant message a notice the harness wrote, not the clone?
 */
const isNoticeOfHarness = (input: { message: unknown }): boolean =>
  isTranscriptRecord(input.message) && input.message.model === '<synthetic>';

/**
 * .what = the text of a content field, whether it arrived as a string or as text blocks
 * .why = the harness writes both shapes, for prompts and tool results alike; readers see one
 */
const asResultText = (input: { content: unknown }): string => {
  if (typeof input.content === 'string') return input.content;
  if (!Array.isArray(input.content)) return '';
  return input.content
    .filter(
      (block: { type?: unknown; text?: unknown }) =>
        block?.type === 'text' && typeof block.text === 'string',
    )
    .map((block: { text: string }) => block.text)
    .join('\n');
};
