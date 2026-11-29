/**
 * .what = the tree of `rhx instinct.of --role <role> --transcript <path>`: what one hand run found
 * .why = a pure render, so the shapes a run can take (none enabled, faults, a hold) are snapped at
 *        the unit grain, with no brain to ask
 */
export const asInstinctOfRunTree = (input: {
  shown: string;
  role: string;
  result: {
    enabled: number;
    nudges: string[];
    held: string | null;
    faults: Array<{ slug: string; fault: string }>;
  };
}): string => {
  const { result } = input;
  const heldLeaf = `held: ${result.held ? 'yes' : 'no'}`;
  return [
    '🦉 so it is',
    '',
    `🫧 ${input.shown}`,
    `   ├─ enabled: ${result.enabled}`,
    `   ├─ soft nudges: ${result.nudges.length}`,
    `   ├─ faults: ${result.faults.length}`,
    ...result.faults.map(
      (fault, index) =>
        `   │  ${index === result.faults.length - 1 ? '└─' : '├─'} ${fault.slug}: ${fault.fault}`,
    ),
    // no instinct enabled is an empty run: name the step that gives it a judge
    ...(result.enabled === 0
      ? [
          `   ├─ ${heldLeaf}`,
          `   └─ next: enable one with: rhx instinct.of --role ${input.role} set --as enabled`,
        ]
      : [`   └─ ${heldLeaf}`]),
    ...result.nudges.flatMap((nudge) => ['', nudge]),
    ...(result.held ? ['', result.held] : []),
    '',
  ].join('\n');
};
