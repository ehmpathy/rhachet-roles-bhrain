/**
 * .what = whether a project dir is in scope: scope `all` keeps each; scope `tree` keeps only
 *         this tree's dir
 */
export const isProjectDirInScope = (input: {
  slug: string;
  scope: 'tree' | 'all';
  slugOfTree: string;
}): boolean => input.scope === 'all' || input.slug === input.slugOfTree;
