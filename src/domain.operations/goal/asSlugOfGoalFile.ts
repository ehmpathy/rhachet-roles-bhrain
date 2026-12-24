/**
 * .what = the slug a goal store file names, or null when the file is not a goal or flag file
 * .why = a slug may hold dots, so a loose match on a file name lets slug `fix` claim the files
 *        of slug `v1.fix`; the whole slug between the offset and the suffix is the only match
 */
export const asSlugOfGoalFile = (input: {
  file: string;
  kind: 'goal' | 'flag';
}): string | null => {
  const pattern =
    input.kind === 'goal'
      ? /^\d+\.(.+)\.goal\.yaml$/
      : /^\d+\.(.+)\.status=[^.]+\.flag$/;
  return pattern.exec(input.file)?.[1] ?? null;
};
