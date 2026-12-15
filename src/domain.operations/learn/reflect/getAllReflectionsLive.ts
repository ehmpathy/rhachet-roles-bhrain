import { getOneLearnerSkillCacheDir } from '../getOneLearnerSkillCacheDir';
import { daoReflection } from './daoReflection';
import { isReflectionLive } from './isReflectionLive';
import type { Reflection } from './Reflection';

/**
 * .what = every reflection still live in this tree (open, and under the stall cap), plus the
 *         record files that would not read
 * .why = the reflect Stop hook serves them; a peer skill (the walk) asks whether any is live
 *        through this one public read, so it never reaches into reflect's dao or its cache path.
 *        a reflection lifted past the cap is dormant, so it neither blocks a stop nor holds the
 *        walk. a corrupt record is skipped and named, so it never blinds a hook to its peers
 */
export const getAllReflectionsLive = (input: {
  cwd: string;
}): { reflections: Reflection[]; filesUnreadable: string[] } => {
  const { dir } = getOneLearnerSkillCacheDir({
    cwd: input.cwd,
    skill: 'learn.via.reflect',
  });
  const { reflections, filesUnreadable } = daoReflection.getAllReadable({
    dir,
  });
  return {
    reflections: reflections.filter((reflection) =>
      isReflectionLive({ reflection }),
    ),
    filesUnreadable,
  };
};
