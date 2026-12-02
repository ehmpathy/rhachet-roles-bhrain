/**
 * .what = the top-level record kinds a give-up verdict reads
 * .why = attachments, queue ops, snapshots, and progress lines open no turn and hold no step
 */
const TYPE_READ = /"type":\s*"(?:user|assistant)"/;

/**
 * .what = a tool result block, and the flag that marks it an error
 */
const TYPE_TOOL_RESULT = /"type":\s*"tool_result"/;
const FLAG_IS_ERROR = /"is_error":\s*true/;

/**
 * .what = can a read skip this transcript line without a parse?
 * .why = a parse is the cost of a corpus read, and most bytes sit in lines no pattern
 *        reads: successful tool results (file reads, command output) and non-turn records
 *
 * .note = lossless by construction. a read needs prompts, assistant text and tool calls,
 *         and tool results only when a pattern reads them: error results always (a
 *         `tool` pattern `when: error`), success results only when a `when: any` one asks. a success
 *         result never opens a turn (`isHumanTurn` rejects any record with a tool_result)
 *         and never counts as a call
 * .note = a match is structural only: inside a json string every quote is escaped
 *         (`\"type\":\"user\"`), so text a human typed can never match these patterns
 * .note = a false keep costs one parse; only a false skip could lose a match, and each rule
 *         skips only what no pattern reads
 */
export const isTranscriptLineSkippable = (input: {
  line: string;
  isToolTextRead: boolean;
}): boolean => {
  // a record kind that holds no turn and no step
  if (!TYPE_READ.test(input.line)) return true;

  // a record of tool results, none an error, when no pattern reads success text
  if (input.isToolTextRead) return false;
  return (
    TYPE_TOOL_RESULT.test(input.line) && !FLAG_IS_ERROR.test(input.line)
  );
};
