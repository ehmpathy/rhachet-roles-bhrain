import * as path from 'path';

import { getOneFileTextOrNull } from '@src/utils/fs/getOneFileTextOrNull';

import { getRepoClaudeSettingsPath } from './getRepoClaudeSettingsPath';

/**
 * .what = one hook the repo registers: the event it fires on, its command, its timeout
 * .why = a suite that binds a role's declaration or a cap to the hooks on disk needs the
 *        sites, whichever layout holds them
 */
export type RepoClaudeHookSite = {
  event: string;
  author: string | null;
  command: string;
  timeout: number | null;
};

/**
 * .what = the shape of a Claude Code settings hook entry these suites read
 * .why = settings.json has no shipped type; declare the minimal contract read here
 */
type Settings = {
  hooks?: Record<
    string,
    { hooks?: { command?: string; author?: string; timeout?: number }[] }[]
  >;
};

/**
 * .what = the field order of a dispatch manifest row, as rhachet's dispatcher reads it
 * .why = `hooks.dispatch.sh` reads `event matcher timeout author kind path frame args command
 *        when extra`, split by `\x1f`; the command is not the last field
 */
const MANIFEST_FIELD_EVENT = 0;
const MANIFEST_FIELD_TIMEOUT = 2;
const MANIFEST_FIELD_AUTHOR = 3;
const MANIFEST_FIELD_COMMAND = 8;

/**
 * .what = the settings line that hands an event to the dispatcher
 * .why = under the dispatch layout, settings holds one such line per event; it names no
 *        role's command, so it is no site of its own
 */
const isDispatchLine = (command: string): boolean =>
  command.includes('hooks.dispatch.sh');

/**
 * .what = every site in a settings file, less the dispatch lines
 */
const asAllSettingsSites = (settings: Settings): RepoClaudeHookSite[] =>
  Object.entries(settings.hooks ?? {}).flatMap(([event, blocks]) =>
    blocks
      .flatMap((block) => block.hooks ?? [])
      .map((hook) => ({
        event,
        author: hook.author ?? null,
        command: hook.command ?? '',
        timeout: hook.timeout ?? null,
      }))
      .filter((site) => !isDispatchLine(site.command)),
  );

/**
 * .what = every site in a dispatch manifest; `#` rows are comments
 */
const asAllManifestSites = (manifest: string): RepoClaudeHookSite[] =>
  manifest
    .split('\n')
    .filter((line) => line.length > 0 && !line.startsWith('#'))
    .map((line) => line.split('\x1f'))
    .map((fields) => ({
      event: fields[MANIFEST_FIELD_EVENT] ?? '',
      author: fields[MANIFEST_FIELD_AUTHOR] ?? null,
      command: fields[MANIFEST_FIELD_COMMAND] ?? '',
      timeout: Number.isFinite(Number(fields[MANIFEST_FIELD_TIMEOUT]))
        ? Number(fields[MANIFEST_FIELD_TIMEOUT])
        : null,
    }));

/**
 * .what = every hook the repo registers, from the settings layer and the dispatch manifest
 * .why = rhachet 1.54+ writes one dispatch line per event into settings and the role
 *        commands into `hooks.dispatch.manifest` beside it; an older layout holds the
 *        commands in settings. a suite that reads only settings sees none of the roles'
 *        hooks under the new layout, and its clamp passes or fails on an empty set
 *
 * .note = null when the settings file is absent or malformed, so a caller can fail loud
 *         with its own fix; an absent manifest is the old layout, never a fault
 */
export const getAllRepoClaudeHookSites = async (input: {
  repoRoot: string;
}): Promise<{ file: string; sites: RepoClaudeHookSite[] | null }> => {
  // read the settings layer
  const file = getRepoClaudeSettingsPath({ repoRoot: input.repoRoot });
  const source = await getOneFileTextOrNull({ path: file });
  const settings = ((): Settings | null => {
    if (source === null) return null;
    try {
      return JSON.parse(source) as Settings;
    } catch (error) {
      // only a malformed file reads as null; any other fault rethrows
      if (error instanceof SyntaxError) return null;
      throw error;
    }
  })();
  if (settings === null) return { file, sites: null };

  // read the dispatch manifest beside it, if this layout writes one
  const manifest = await getOneFileTextOrNull({
    path: path.join(path.dirname(file), 'hooks.dispatch.manifest'),
  });

  return {
    file,
    sites: [
      ...asAllSettingsSites(settings),
      ...asAllManifestSites(manifest ?? ''),
    ],
  };
};
