import * as path from 'path';

/**
 * .what = where a clone's claude config lives, under a repo or a worktree
 * .why = rhachet gives each actor its own `CLAUDE_CONFIG_DIR`, inside the tree it works in;
 *        that is where an interactive session's transcripts land, never `~/.claude`
 */
const ACTOR_PROJECTS = '.agent/.actors/*/brain/.claude/projects';

/**
 * .what = the trees a clone works in, relative to the home dir
 * .why = repos clone to `~/git/<org>/<repo>`, and worktrees to
 *        `~/git/<org>/_worktrees/<tree>` — the layout rhachet's worktree skills write
 * .note = a tree outside this layout is not found by `@all`; pass its glob directly
 */
const TREES_OF_HOME = ['git/*/*', 'git/*/_worktrees/*'];

/**
 * .what = a glob per place a transcript can live on this machine
 * .why = `@all` means every transcript here: the claude projects roots, plus each actor's
 *        config dir in every repo and worktree
 *
 * .note = main transcripts only (`<root>/<project>/<session>.jsonl`); a reader finds each
 *         session's subagents beside it
 */
export const getAllTranscriptGlobsOfMachine = (input: {
  roots: string[];
  home: string;
}): string[] => {
  const roots = [
    ...input.roots,
    ...TREES_OF_HOME.map((trees) =>
      path.join(input.home, trees, ACTOR_PROJECTS),
    ),
  ];
  return [...new Set(roots)].map((root) => path.join(root, '*', '*.jsonl'));
};
