import * as fs from 'fs';
import * as path from 'path';
import { given, then, when } from 'test-fns';

import { ROLE_DRIVER } from './driver/getDriverRole';
import { ROLE_LEARNER } from './learner/getLearnerRole';

const yaml = require('js-yaml');

/**
 * .what = the generic hook events rhachet declares; a brain event name (SessionStart, PreToolUse,
 *         Stop, ...) is one brain's word for one of these, so a mech.yml never keys on it
 */
const EVENTS_GENERIC = [
  'onBoot',
  'onTool',
  'onStop',
  'onTalk',
  'onPermission',
] as const;

/**
 * .what = one hook line of a role's mech.yml, as parsed
 */
interface MechHookLine {
  on: string;
  filter?: { what: string; when: string };
  run: string;
}

/**
 * .what = one hook the role registers with rhachet, flattened with its event
 */
interface RoleHookRegistered {
  on: string;
  command: string;
  filter: { what: string; when: string } | null;
}

/**
 * .what = reads a role's mech.yml hook lines from its source dir
 */
const getAllMechHookLines = (input: { role: string }): MechHookLine[] => {
  const doc = yaml.load(
    fs.readFileSync(path.join(__dirname, input.role, 'mech.yml'), 'utf-8'),
  ) as { hook: Record<string, MechHookLine> };
  return Object.values(doc.hook);
};

/**
 * .what = every hook a role registers on the brain, one entry per hook
 */
const getAllRoleHooksRegistered = (input: {
  role: typeof ROLE_DRIVER;
}): RoleHookRegistered[] => {
  const onBrain = (input.role.hooks?.onBrain ?? {}) as Record<
    string,
    { command: string; filter?: { what: string; when: string } }[]
  >;
  return Object.entries(onBrain).flatMap(([on, hooks]) =>
    hooks.map((hook) => ({
      on,
      command: hook.command,
      filter: hook.filter ?? null,
    })),
  );
};

describe('roleMechClamps', () => {
  [
    { slug: 'driver', role: ROLE_DRIVER },
    { slug: 'learner', role: ROLE_LEARNER },
  ].forEach(({ slug, role }) => {
    given(`[case] the ${slug} role's mech.yml`, () => {
      const lines = getAllMechHookLines({ role: slug });
      const registered = getAllRoleHooksRegistered({ role });

      when('[t0] each hook line is read', () => {
        then(
          'its on: is a generic rhachet event, never a brain event name',
          () => {
            lines.forEach((line) =>
              expect(EVENTS_GENERIC).toContain(line.on as never),
            );
          },
        );

        then(
          'its on:, filter, and run: equal a hook the role registers, so the budget prices the call that runs',
          () => {
            lines.forEach((line) =>
              expect(registered).toContainEqual({
                on: line.on,
                command: line.run,
                filter: line.filter ?? null,
              }),
            );
          },
        );
      });

      when('[t1] each registered hook is read', () => {
        then('it has a mech.yml line: no hook runs unpriced', () => {
          registered.forEach((hook) =>
            expect(
              lines.map((line) => ({
                on: line.on,
                command: line.run,
                filter: line.filter ?? null,
              })),
            ).toContainEqual(hook),
          );
        });
      });
    });
  });
});
