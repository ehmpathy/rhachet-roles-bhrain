import { asIsoDateStamp, asIsoTimeStamp, toMilliseconds } from 'iso-time';

import { asLogDirMintedAt } from '@src/domain.operations/review/asLogDirMintedAt';
import { isErrnoOfCode } from '@src/infra/fs/isErrnoOfCode';

import * as fs from 'node:fs/promises';
import * as path from 'node:path';
import type { InstinctAskMeter } from './InstinctAskMeter';
import {
  INSTINCT_ASK_ARTIFACT,
  type InstinctAskArgsRecord,
  type InstinctAskFaultRecord,
  type InstinctAskMetricsRealized,
  type InstinctAskSkippedRecord,
} from './InstinctAskRecord';

/**
 * .what = one json artifact of an ask: its body, absent, or the fault that it would not parse
 * .why = an absent artifact is a fact the grade reads; a torn one is named, never read as absent
 */
const getOneArtifactJson = async (input: {
  dir: string;
  artifact: keyof typeof INSTINCT_ASK_ARTIFACT;
}): Promise<
  | { kind: 'body'; body: unknown }
  | { kind: 'absent' }
  | { kind: 'torn'; fault: string }
> => {
  const file = path.join(input.dir, INSTINCT_ASK_ARTIFACT[input.artifact]);
  const raw = await fs.readFile(file, 'utf-8').catch((error: unknown) => {
    if (isErrnoOfCode({ error, code: 'ENOENT' })) return null;
    throw error;
  });
  if (raw === null) return { kind: 'absent' };
  try {
    return { kind: 'body', body: JSON.parse(raw) };
  } catch (error) {
    // a torn write is a SyntaxError; any other fault is a defect
    if (!(error instanceof SyntaxError)) throw error;
    return {
      kind: 'torn',
      fault: `${INSTINCT_ASK_ARTIFACT[input.artifact]}: ${error.message}`,
    };
  }
};

/**
 * .what = an artifact's body, bound to the field names of its declared record
 * .why = a file on disk is untrusted input, so each field below is read through an optional chain;
 *        the bind is to the names, so a rename on the write side fails here at compile time
 */
const asBodyOf = <TRecord>(outcome: {
  kind: string;
  body?: unknown;
}): Partial<TRecord> | null =>
  outcome.kind === 'body' && typeof outcome.body === 'object' && outcome.body
    ? (outcome.body as Partial<TRecord>)
    : null;

/**
 * .what = the faults of every artifact that did not parse, joined, or null when each parsed
 * .why = a reader who repairs one torn file must not learn of the next only on the re-run
 */
const asTornFaults = (input: {
  outcomes: Array<{ kind: string; fault?: string }>;
}): string | null => {
  const faults = input.outcomes
    .filter((outcome) => outcome.kind === 'torn')
    .map((outcome) => outcome.fault ?? 'torn');
  return faults.length === 0 ? null : faults.join('; ');
};

/**
 * .what = the grade of one ask, from which artifacts hold
 * .why = a skip record means no brain was called (refused); realized tokens and a cost mean it
 *        was billed and measured (metered); else the bill is unknown
 */
const asInstinctAskGrade = (input: {
  skippedBody: Partial<InstinctAskSkippedRecord> | null;
  realizedBody: Partial<InstinctAskMetricsRealized> | null;
}): InstinctAskMeter['grade'] => {
  if (input.skippedBody) return 'refused';
  const isMeasured = Boolean(
    input.realizedBody?.tokens && input.realizedBody.cost?.total,
  );
  return isMeasured ? 'metered' : 'unknown';
};

/**
 * .what = meter one ask from its log dir
 * .why = the leaf each breadth maps over; the grade follows from which artifacts exist: a skip
 *        record → refused, realized metrics → metered, else unknown
 */
export const getOneInstinctAskMeter = async (input: {
  dir: string;
}): Promise<InstinctAskMeter> => {
  const [args, realized, response, skipped, fault] = await Promise.all([
    getOneArtifactJson({ dir: input.dir, artifact: 'args' }),
    getOneArtifactJson({ dir: input.dir, artifact: 'realized' }),
    getOneArtifactJson({ dir: input.dir, artifact: 'response' }),
    getOneArtifactJson({ dir: input.dir, artifact: 'skipped' }),
    getOneArtifactJson({ dir: input.dir, artifact: 'fault' }),
  ]);
  const faultBody = asBodyOf<InstinctAskFaultRecord>(fault);
  const argsBody = asBodyOf<InstinctAskArgsRecord>(args);
  const realizedBody = asBodyOf<InstinctAskMetricsRealized>(realized);
  const responseBody = asBodyOf<{ concerns: unknown[] }>(response);
  const skippedBody = asBodyOf<InstinctAskSkippedRecord>(skipped);
  const defect = asTornFaults({
    outcomes: [args, realized, response, skipped, fault],
  });
  const grade = asInstinctAskGrade({ skippedBody, realizedBody });

  const minted = asLogDirMintedAt({ name: path.basename(input.dir) });
  return {
    dir: input.dir,
    mintedAt: asIsoTimeStamp(minted),
    on: asIsoDateStamp(minted),
    grade,
    entry: argsBody?.entry ?? faultBody?.entry ?? null,
    brain: argsBody?.brain ?? null,
    prefix: argsBody?.prefix ?? null,
    textChars: argsBody?.text?.chars ?? null,
    tokens: grade === 'metered' ? (realizedBody?.tokens ?? null) : null,
    cost: grade === 'metered' ? (realizedBody?.cost?.total ?? null) : null,
    ms:
      grade === 'metered' && realizedBody?.time
        ? toMilliseconds(realizedBody.time)
        : null,
    flags: Array.isArray(responseBody?.concerns)
      ? responseBody.concerns.length
      : null,
    contradictions: skippedBody?.contradictions ?? null,
    defect,
    fault: faultBody
      ? {
          class: faultBody.class ?? 'unknown',
          headline: faultBody.headline ?? '',
          hint: faultBody.hint ?? null,
        }
      : null,
  };
};
