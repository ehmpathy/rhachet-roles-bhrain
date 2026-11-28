import * as fs from 'node:fs/promises';
import * as path from 'node:path';
import {
  INSTINCT_ASK_ARTIFACT,
  type InstinctAskArgsRecord,
  type InstinctAskFaultRecord,
  type InstinctAskMetricsRealized,
  type InstinctAskNudgeRecord,
  type InstinctAskSkippedRecord,
  type InstinctAskUnansweredRecord,
} from './InstinctAskRecord';

/**
 * .what = the content each artifact holds, by its key
 * .why = the bind between a key and its shape, so a write of the wrong record is a type error
 */
type InstinctAskArtifactContent = {
  args: InstinctAskArgsRecord;
  prompt: string;
  response: unknown;
  realized: InstinctAskMetricsRealized;
  skipped: InstinctAskSkippedRecord;
  nudge: InstinctAskNudgeRecord;
  unanswered: InstinctAskUnansweredRecord;
  fault: InstinctAskFaultRecord;
};

/**
 * .what = write one artifact of an ask into its log dir; a string is written as is, else json
 * .why = the one writer of the trail the meter reads, so the file names and their shapes are
 *        set in one place
 */
export const setInstinctAskArtifact = async <
  TKey extends keyof InstinctAskArtifactContent,
>(input: {
  logDir: string;
  artifact: TKey;
  content: InstinctAskArtifactContent[TKey];
}): Promise<void> => {
  await fs.mkdir(input.logDir, { recursive: true });
  await fs.writeFile(
    path.join(input.logDir, INSTINCT_ASK_ARTIFACT[input.artifact]),
    typeof input.content === 'string'
      ? input.content
      : JSON.stringify(input.content, null, 2),
  );
};
