import { asInstinctPlansOfStop } from '../asInstinctPlansOfStop';
import { asInstinctRecordsOwnerSlug } from '../asInstinctRecordsOwnerSlug';
import { getOneInstinctOfStatus } from '../getOneInstinctOfStatus';

/**
 * .what = each role a session runs, with its link, its instincts at the nudge each gate earned,
 *         and the slug that owns the record check
 * .why = the tick asks only what these plans name; each role reads its own instincts.yml once
 */
export const getAllInstinctDaemonRolePlans = async (input: {
  repoRoot: string;
  roles: string[];
}): Promise<
  Array<{
    role: string;
    roleLink: string;
    plans: ReturnType<typeof asInstinctPlansOfStop>;
    ownerSlug: ReturnType<typeof asInstinctRecordsOwnerSlug>;
  }>
> =>
  Promise.all(
    input.roles.map(async (role) => {
      const status = await getOneInstinctOfStatus({
        repoRoot: input.repoRoot,
        role,
        to: null,
      });
      return {
        role,
        roleLink: status.roleLink,
        plans: asInstinctPlansOfStop({ instincts: status.instincts }),
        ownerSlug: asInstinctRecordsOwnerSlug({ instincts: status.instincts }),
      };
    }),
  );
