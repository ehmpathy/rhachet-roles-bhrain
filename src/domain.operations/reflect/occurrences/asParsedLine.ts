import {
  isTranscriptRecord,
  type TranscriptRecord,
} from '@src/domain.operations/reflect/tokens/isTranscriptRecord';

/**
 * .what = a line parsed to a record; null for a json value that is not a record; `torn`
 *         for a line that is not json at all
 * .why = a live session's last line may be half-written, and a copied file may hold a torn
 *        line mid-file; either costs one line, never the file
 */
export const asParsedLine = (input: {
  line: string;
}): TranscriptRecord | null | 'torn' => {
  try {
    const value: unknown = JSON.parse(input.line);
    return isTranscriptRecord(value) ? value : null;
  } catch (error) {
    if (error instanceof SyntaxError) return 'torn';
    throw error;
  }
};
