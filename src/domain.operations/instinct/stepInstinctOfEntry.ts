import { asSkepticismDir } from '@src/domain.operations/skepticism/asSkepticismDir';

import { asInstinctConcernsVoiced } from './asInstinctConcernsVoiced';
import { asInstinctGlobsOfRole } from './asInstinctGlobsOfRole';
import type { InstinctNudge, InstinctOfRole } from './asInstinctsConfig';
import { setInstinctAskArtifact } from './meter/setInstinctAskArtifact';
import { setInstinctConcernsFlaggedOnce } from './setInstinctConcernsFlaggedOnce';
import {
  INSTINCT_BRAIN_DEFAULT,
  type InstinctAskContext,
  stepInstinct,
} from './stepInstinct';

/**
 * .what = one ask of one instinct, through the role link, with each claim flagged at most once
 * .why = the hand run and the daemon both ask the same way, so the two can never drift; and both
 *        meet the loop guard here, so a flag never opens a chain of turns
 */
export const stepInstinctOfEntry = async (
  input: {
    repoRoot: string;
    roleLink: string;
    role: string;
    instinct: InstinctOfRole;
    transcriptPath: string;
    route: string | null;

    /**
     * .what = the nudge this ask runs at, after the gate: what the meter rolls up by
     */
    nudge: InstinctNudge;

    /**
     * .what = whether this ask owns the stop's record check (`asInstinctRecordsOwnerSlug`)
     */
    isRecordsOwner: boolean;

    /**
     * .what = the trail the caller opened, or null to open one in the ask
     */
    logDir: string | null;

    /**
     * .what = the batch the daemon sliced past this instinct's cursor, or null to read the last
     *         turn of `transcriptPath`
     */
    entries: Record<string, unknown>[] | null;

    /**
     * .what = the ask's own key (the daemon's session and byte range), or null for a hand run
     * .why = a daemon ask whose verdict never landed is asked again over the same range; its
     *        claim marks must read fresh then, or the seat never hears the concern
     */
    askKey: string | null;
  },
  context?: InstinctAskContext,
): ReturnType<typeof stepInstinct> => {
  const result = await stepInstinctOfEntryAsked(input, context);

  // a skip may still carry the recorded contradictions, so it meets the gate and the guard too
  if (result.status === 'planned') return result;

  // only what the entry's replay earned is voiced; the rest stays in the trail, and is never
  // marked flagged, so a later earned voice still says it
  const voiced = asInstinctConcernsVoiced({
    instinct: input.instinct,
    concerns: result.concerns,
    contradictions: result.contradictions,
  });
  const guarded = await setInstinctConcernsFlaggedOnce({
    repoRoot: input.repoRoot,
    transcriptPath: input.transcriptPath,
    slug: input.instinct.slug,
    concerns: voiced,
    askKey: input.askKey,
  });

  // a flag the seat left unanswered is held back, never said twice, and recorded as the miss
  if (guarded.concernsUnanswered.length > 0 && result.logDir)
    await setInstinctAskArtifact({
      logDir: result.logDir,
      artifact: 'unanswered',
      content: { concerns: guarded.concernsUnanswered },
    });
  return { ...result, concerns: guarded.concernsFresh };
};

/**
 * .what = the ask itself, with each glob prefixed by the role link
 */
const stepInstinctOfEntryAsked = (
  input: {
    repoRoot: string;
    roleLink: string;
    role: string;
    instinct: InstinctOfRole;
    transcriptPath: string;
    route: string | null;
    nudge: InstinctNudge;
    isRecordsOwner: boolean;
    logDir: string | null;
    entries: Record<string, unknown>[] | null;
    askKey: string | null;
  },
  context: InstinctAskContext | undefined,
): ReturnType<typeof stepInstinct> =>
  stepInstinct(
    {
      entry: {
        slug: input.instinct.slug,
        role: input.role,
        nudge: input.nudge,
      },
      recordsDir: input.isRecordsOwner
        ? asSkepticismDir({ repoRoot: input.repoRoot, route: input.route })
        : null,
      logDir: input.logDir,
      rules: asInstinctGlobsOfRole({
        globs: input.instinct.rules,
        roleLink: input.roleLink,
      }),
      refs: asInstinctGlobsOfRole({
        globs: input.instinct.refs,
        roleLink: input.roleLink,
      }),
      optionalRules: false,
      entries: input.entries,
      cites: input.instinct.cites,
      transcriptPath: input.transcriptPath,
      filter: input.instinct.filter,
      requires: input.instinct.requires,
      brain: INSTINCT_BRAIN_DEFAULT,
      mode: 'apply',
      cwd: input.repoRoot,
    },
    context,
  );
