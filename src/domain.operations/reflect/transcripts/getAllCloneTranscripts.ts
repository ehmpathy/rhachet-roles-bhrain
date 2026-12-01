import * as fs from 'fs';
import * as path from 'path';
import * as readline from 'readline';

import { getAllInSequence } from '@src/domain.operations/reflect/tokens/getAllInSequence';
import { computeProjectSlug } from '@src/domain.operations/transcript/computeProjectSlug';
import { getAllClaudeProjectsRoots } from '@src/domain.operations/transcript/getAllClaudeProjectsRoots';
import { isFileUnreadableFault } from '@src/infra/fs/isFileUnreadableFault';

import { asActorOfDirName } from './asActorOfDirName';
import { asProjectsRootsUnique } from './asProjectsRootsUnique';
import {
  asTranscriptSessionStats,
  type TranscriptSessionStats,
} from './asTranscriptSessionStats';
import { isProjectDirInScope } from './isProjectDirInScope';
import { isSessionFileOfPrefix } from './isSessionFileOfPrefix';

/**
 * .what = one session transcript of one clone, with its stats
 * .why = a human resumes a session by its id AND the config dir it was written under: a
 *        session forked into two actors holds one id in two dirs
 */
export type CloneTranscript = {
  actor: string;
  configDir: string;
  slug: string;
  session: string;
  path: string;
  bytes: number;
  stats: TranscriptSessionStats | null;
  fault: string | null;
};

/**
 * .what = the projects roots to search, each with the actor that owns it
 * .why = each clone of this repo runs under `.agent/.actors/<actor>/brain/.claude`; the
 *        human's own sessions sit under `$CLAUDE_CONFIG_DIR` or `~/.claude`
 */
const getAllProjectsRootsOwned = (input: {
  repoRoot: string;
  cwd: string;
  env: { CLAUDE_CONFIG_DIR: string | null; HOME: string | null };
}): { actor: string; root: string }[] => {
  const ofActors = getAllProjectsRootsOfActors({ repoRoot: input.repoRoot });
  const ofHuman = getAllClaudeProjectsRoots({
    env: input.env,
    cwd: input.cwd,
  }).map((root) => ({ actor: 'human', root }));

  // one entry per root present: an actor's dir set as `$CLAUDE_CONFIG_DIR` keeps its actor name
  return asProjectsRootsUnique({
    owned: [...ofActors, ...ofHuman].filter((owned) =>
      fs.existsSync(owned.root),
    ),
  });
};

/**
 * .what = the projects root of each clone under `.agent/.actors/`, by actor name
 */
const getAllProjectsRootsOfActors = (input: {
  repoRoot: string;
}): { actor: string; root: string }[] => {
  const actorsDir = path.join(input.repoRoot, '.agent', '.actors');
  if (!fs.existsSync(actorsDir)) return [];
  return fs
    .readdirSync(actorsDir)
    .sort()
    .map((name) => ({
      actor: asActorOfDirName({ name }),
      root: path.join(actorsDir, name, 'brain', '.claude', 'projects'),
    }));
};

/**
 * .what = the session transcript files under each owned projects root, each with its address
 * .why = a root holds one project dir per worktree; scope `tree` keeps this tree's dir alone,
 *        and a `session` prefix narrows to the sessions that start with it
 */
const getAllCloneTranscriptFiles = (input: {
  owned: { actor: string; root: string }[];
  scope: 'tree' | 'all';
  slugOfTree: string;
  session: string | null;
}): Omit<CloneTranscript, 'bytes' | 'stats' | 'fault'>[] => {
  const dirs = input.owned.flatMap((owned) =>
    getAllProjectDirsOfOwned({ ...owned, ...input }),
  );
  return dirs.flatMap((dir) =>
    getAllSessionFilesOfProjectDir({ ...dir, session: input.session }),
  );
};

/**
 * .what = the project dirs in scope under one owned projects root, each with its owner
 */
const getAllProjectDirsOfOwned = (input: {
  actor: string;
  root: string;
  scope: 'tree' | 'all';
  slugOfTree: string;
}): { actor: string; root: string; slug: string }[] =>
  fs
    .readdirSync(input.root)
    .filter((slug) => isProjectDirInScope({ ...input, slug }))
    .filter((slug) => fs.statSync(path.join(input.root, slug)).isDirectory())
    .map((slug) => ({ actor: input.actor, root: input.root, slug }));

/**
 * .what = the session files of one project dir, each with its address
 */
const getAllSessionFilesOfProjectDir = (input: {
  actor: string;
  root: string;
  slug: string;
  session: string | null;
}): Omit<CloneTranscript, 'bytes' | 'stats' | 'fault'>[] =>
  fs
    .readdirSync(path.join(input.root, input.slug))
    .filter((name) => isSessionFileOfPrefix({ name, session: input.session }))
    .map((name) => ({
      actor: input.actor,
      configDir: path.dirname(input.root),
      slug: input.slug,
      session: path.basename(name, '.jsonl'),
      path: path.join(input.root, input.slug, name),
    }));

/**
 * .what = an entry with only the keys the stats read
 * .why = a 100MB transcript held whole as parsed objects would hold every tool result
 */
const asEntryLean = (input: {
  entry: Record<string, unknown>;
}): Record<string, unknown> => {
  const { type, isMeta, isSidechain, isCompactSummary, timestamp } =
    input.entry;
  const message = input.entry.message as { content?: unknown } | undefined;
  return {
    type,
    isMeta,
    isSidechain,
    isCompactSummary,
    timestamp,
    message: type === 'user' ? { content: message?.content } : undefined,
    attachment: type === 'attachment' ? input.entry.attachment : undefined,
  };
};

/**
 * .what = reads one transcript line by line into its stats
 * .why = a long session runs past 100MB; a stream holds one line at a time, not the file
 * .note = a torn line (a write in flight) is a SyntaxError: skipped, not fatal. any other fault
 *         is a defect, and is thrown, so the caller keeps it on the row as a fault
 */
const getOneTranscriptSessionStats = async (input: {
  path: string;
}): Promise<TranscriptSessionStats> => {
  const lines = readline.createInterface({
    input: fs.createReadStream(input.path, 'utf8'),
    crlfDelay: Infinity,
  });
  // .note = deliberate mutation: a stream yields one line at a time, so the lean entries
  //         accumulate in place; the array never leaves this function
  const entries: Record<string, unknown>[] = [];
  for await (const line of lines) {
    if (!line.trim()) continue;
    const entry = (() => {
      try {
        return JSON.parse(line) as Record<string, unknown>;
      } catch (error) {
        if (!(error instanceof SyntaxError)) throw error;
        return null;
      }
    })();
    if (entry) entries.push(asEntryLean({ entry }));
  }
  return asTranscriptSessionStats({ entries });
};

/**
 * .what = every session transcript of every clone in this repo, with its stats
 * .why = several clones work one tree under distinct actors; to find the session a human
 *        spoke to, each transcript must be read for its last human prompt
 * .note = scope `tree` keeps this tree's project dir only; `all` keeps every project dir
 * .note = a transcript that cannot be read is kept with its fault, never dropped
 */
export const getAllCloneTranscripts = async (input: {
  repoRoot: string;
  cwd: string;
  scope: 'tree' | 'all';
  session: string | null;
  env: { CLAUDE_CONFIG_DIR: string | null; HOME: string | null };
}): Promise<CloneTranscript[]> => {
  const found = getAllCloneTranscriptFiles({
    owned: getAllProjectsRootsOwned(input),
    scope: input.scope,
    slugOfTree: computeProjectSlug({ cwd: input.repoRoot }),
    session: input.session,
  });

  // read one transcript at a time: hundreds of files, some past 100MB, read at once would
  // open every file together. a fault stays on its row
  return getAllInSequence({
    items: found,
    step: async (transcript): Promise<CloneTranscript> => {
      const bytes =
        fs.statSync(transcript.path, { throwIfNoEntry: false })?.size ?? 0;
      try {
        const stats = await getOneTranscriptSessionStats({
          path: transcript.path,
        });
        return { ...transcript, bytes, stats, fault: null };
      } catch (error) {
        // a file the os will not read (gone, denied) stays on its row; any other fault is a defect
        if (!isFileUnreadableFault({ error })) throw error;
        return {
          ...transcript,
          bytes,
          stats: null,
          fault: error instanceof Error ? error.message : String(error),
        };
      }
    },
  });
};
