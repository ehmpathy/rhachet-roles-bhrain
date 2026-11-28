import * as path from 'node:path';

/**
 * .what = the role slug a role link dir names: `.agent/repo=bhrain/role=skeptic` → `skeptic`
 * .why = a refusal that lists the roles a caller may pass names them by the slug `--role` takes
 */
export const asRoleSlugOfRoleLink = (input: { roleLink: string }): string =>
  path.basename(input.roleLink).replace(/^role=/, '');
