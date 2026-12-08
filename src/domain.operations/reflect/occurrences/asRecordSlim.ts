import {
  isTranscriptRecord,
  type TranscriptRecord,
} from '@src/domain.operations/reflect/tokens/isTranscriptRecord';

/**
 * .what = how much of a tool result the read keeps
 * .why = a gate names its refusal in the first lines; a regex over megabytes of command
 *        output costs more than it finds
 */
const RESULT_HEAD_CHARS = 2000;

/**
 * .what = how much of a tool call's input the read keeps
 * .why = an answer names a command or a path, and both sit in the first chars of the input
 */
const INPUT_HEAD_CHARS = 600;

/**
 * .what = a record cut to the fields the turn split reads
 * .why = a record holds megabytes of tool input and output; only the type flags, the text
 *        and call blocks, and the head of each tool result and call input matter here
 */
export const asRecordSlim = (input: {
  record: TranscriptRecord;
}): TranscriptRecord => {
  const message = input.record.message;
  const content = isTranscriptRecord(message) ? message.content : null;
  return {
    type: input.record.type,
    isMeta: input.record.isMeta,
    isSidechain: input.record.isSidechain,
    isCompactSummary: input.record.isCompactSummary,
    message: {
      model: isTranscriptRecord(message) ? message.model : undefined,
      content: Array.isArray(content)
        ? content.map((block: TranscriptRecord) => ({
            type: block?.type,
            text: block?.text,
            id: block?.id,
            name: block?.name,
            input:
              block?.type === 'tool_use'
                ? asInputHead({ input: block.input })
                : undefined,
            tool_use_id: block?.tool_use_id,
            content:
              block?.type === 'tool_result'
                ? asResultHead({ content: block.content })
                : undefined,
            is_error: block?.is_error,
          }))
        : content,
    },
  };
};

/**
 * .what = the head of a tool call's input, as one json string
 */
const asInputHead = (input: { input: unknown }): string => {
  if (input.input === undefined || input.input === null) return '';
  return JSON.stringify(input.input).slice(0, INPUT_HEAD_CHARS);
};

/**
 * .what = the head of a tool result's text, whether it arrived as a string or as blocks
 */
const asResultHead = (input: { content: unknown }): string => {
  if (typeof input.content === 'string')
    return input.content.slice(0, RESULT_HEAD_CHARS);
  if (!Array.isArray(input.content)) return '';
  return input.content
    .filter(
      (block: { type?: unknown; text?: unknown }) =>
        block?.type === 'text' && typeof block.text === 'string',
    )
    .map((block: { text: string }) => block.text)
    .join('\n')
    .slice(0, RESULT_HEAD_CHARS);
};
