import * as fs from 'fs/promises';
import { BadRequestError } from 'helpful-errors';
import * as path from 'path';

import { getOneResearchBindPlan } from './getOneResearchBindPlan';

/**
 * .what = binds a research directory to the current branch via flag file
 * .why = enables subsequent research commands to auto-resolve the research dir
 */
export const setResearchBind = async (input: {
  researchDir: string;
  cwd?: string;
}): Promise<{ researchDir: string; flagPath: string; branchName: string }> => {
  const cwd = input.cwd ?? process.cwd();

  // validate research directory found
  const researchAbsolute = path.resolve(input.researchDir);
  try {
    await fs.access(researchAbsolute);
  } catch {
    throw new BadRequestError(
      `research directory does not exist: ${input.researchDir}`,
      { researchDir: input.researchDir },
    );
  }

  // decide the bind; every refusal (no repo, protected branch, a prior bind) fires here
  const plan = await getOneResearchBindPlan({
    researchDir: researchAbsolute,
    cwd,
  });
  const researchRelative = path.relative(cwd, researchAbsolute) || '.';

  // the same research already bound → idempotent return
  if (plan.flagPathFound)
    return {
      researchDir: researchRelative,
      flagPath: plan.flagPathFound,
      branchName: plan.branch,
    };

  // write the flag file
  const bindDir = path.join(researchAbsolute, '.bind');
  await fs.mkdir(bindDir, { recursive: true });
  const flagPath = path.join(
    bindDir,
    `${plan.branchFlat}.${plan.researchName}.flag`,
  );
  const flagContent = `branch: ${plan.branch}\nresearch: ${plan.researchName}\nbound_by: init.research skill\n`;
  await fs.writeFile(flagPath, flagContent);

  return { researchDir: researchRelative, flagPath, branchName: plan.branch };
};
