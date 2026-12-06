import * as fs from 'fs/promises';
import * as path from 'path';
import { given, then, when } from 'test-fns';

import { ROLE_RESEARCHER } from './getResearcherRole';

// js-yaml ships no types here; the repo requires it the same way in goal.ts and getGoals.ts
const yaml = require('js-yaml');

/**
 * .what = read the researcher's boot.yml as data
 * .why = the boot is what an enrolled clone knows before any route exists
 */
const getOneBootDeclared = async (): Promise<{
  say: string[];
  ref: string[];
  not: string[];
}> => {
  const content = await fs.readFile(path.join(__dirname, 'boot.yml'), 'utf-8');
  // the shape is this repo's own boot.yml contract; a malformed file fails on access, loud
  const parsed: {
    always: { briefs: { say?: string[]; ref?: string[]; not?: string[] } };
  } = yaml.load(content);
  return {
    say: parsed.always.briefs.say ?? [],
    ref: parsed.always.briefs.ref ?? [],
    not: parsed.always.briefs.not ?? [],
  };
};

/**
 * .what = whether a brief path matches a boot.yml `not` glob
 * .why = a `not` brief is declared, read on demand by name; `*` spans one path segment
 */
const isMatchedByNotGlob = (input: { brief: string; glob: string }): boolean =>
  new RegExp(
    `^${input.glob
      .split('*')
      .map((part) => part.replace(/[.+?^${}()|[\]\\]/g, '\\$&'))
      .join('[^/]*')}$`,
  ).test(input.brief);

const RULES_OF_A_BROWSER_READ = [
  'briefs/rule.always.reach-for-bhrowser.md',
  'briefs/rule.forbid.websearch-and-webfetch.md',
  'briefs/rule.forbid.headless-web-reads.md',
  'briefs/rule.always.escalate-bot-walls-headful-then-human.md',
  'briefs/rule.always.enumerate-before-an-absence-claim.md',
  'briefs/rule.forbid.render-artifacts-as-facts.md',
  'briefs/rule.always.settle-or-drop-the-headline.md',
];

describe('getResearcherRole', () => {
  given('[case1] boot.yml completeness', () => {
    when('[t0] briefs directory is enumerated', () => {
      then(
        'every brief in briefs/ is declared in boot.yml as say, ref, or not',
        async () => {
          const briefFiles = (await fs.readdir(path.join(__dirname, 'briefs')))
            .filter((f) => f.endsWith('.md'))
            .map((f) => `briefs/${f}`);
          const declared = await getOneBootDeclared();
          const briefsUndeclared = briefFiles.filter(
            (brief) =>
              ![...declared.say, ...declared.ref].includes(brief) &&
              !declared.not.some((glob) => isMatchedByNotGlob({ brief, glob })),
          );
          expect(briefsUndeclared).toEqual([]);
        },
      );
      then(
        'every `not` glob matches a brief, and none matches a say entry',
        async () => {
          const briefFiles = (await fs.readdir(path.join(__dirname, 'briefs')))
            .filter((f) => f.endsWith('.md'))
            .map((f) => `briefs/${f}`);
          const declared = await getOneBootDeclared();
          for (const glob of declared.not) {
            expect(
              briefFiles.some((brief) => isMatchedByNotGlob({ brief, glob })),
            ).toBe(true);
            expect(
              declared.say.filter((brief) =>
                isMatchedByNotGlob({ brief, glob }),
              ),
            ).toEqual([]);
          }
        },
      );
    });

    when('[t1] boot.yml declares briefs', () => {
      then('all declared briefs exist in briefs/', async () => {
        const briefFiles = (await fs.readdir(path.join(__dirname, 'briefs')))
          .filter((f) => f.endsWith('.md'))
          .map((f) => `briefs/${f}`);
        const declared = await getOneBootDeclared();
        for (const brief of [...declared.say, ...declared.ref])
          expect(briefFiles).toContain(brief);
      });
    });

    when('[t2] each say brief is inspected', () => {
      then(
        'each ships a .min beside it, unless it is a short twin or the catalog index',
        async () => {
          const declared = await getOneBootDeclared();
          const isShortForm = (brief: string) =>
            brief.startsWith('briefs/rule.forbid.') ||
            brief.startsWith('briefs/catalog.of=');
          for (const brief of declared.say.filter((b) => !isShortForm(b)))
            await expect(
              fs.access(path.join(__dirname, `${brief}.min`)),
            ).resolves.toBeUndefined();
        },
      );
    });
  });

  given(
    '[case2] the rules of a browser read boot with the role, no route',
    () => {
      when('[t0] the say list is read', () => {
        then('every rule of a browser read sits at say', async () => {
          const declared = await getOneBootDeclared();
          for (const rule of RULES_OF_A_BROWSER_READ)
            expect(declared.say).toContain(rule);
        });
      });

      when('[t1] the booted reach brief is read, in full and in .min', () => {
        then(
          'it carries the bhrowser path and its setup — headful start, install, link',
          async () => {
            for (const variant of ['', '.min']) {
              const text = await fs.readFile(
                path.join(
                  __dirname,
                  `briefs/rule.always.reach-for-bhrowser.md${variant}`,
                ),
                'utf-8',
              );
              expect(text).toContain(
                'rhx browser.start --mode headfull --as ghost',
              );
              expect(text).toContain(
                'npm install --save-dev rhachet-roles-bhrowser@0.3',
              );
              expect(text).toContain(
                'npx rhachet roles link --repo bhrowser --role playwright',
              );
            }
          },
        );
      });

      when('[t2] the booted forbid brief is read, in full and in .min', () => {
        then('the pointer use of websearch is forbidden too', async () => {
          const full = await fs.readFile(
            path.join(
              __dirname,
              'briefs/rule.forbid.websearch-and-webfetch.md',
            ),
            'utf-8',
          );
          expect(full).toMatch(
            /find a url, a name, a lead \| 🔴 \*\*forbidden\*\*/,
          );
          for (const variant of ['', '.min']) {
            const text = await fs.readFile(
              path.join(
                __dirname,
                `briefs/rule.forbid.websearch-and-webfetch.md${variant}`,
              ),
              'utf-8',
            );
            expect(text).not.toContain('tolerated');
          }
        });
      });
    },
  );

  given('[case3] the package that ships the role', () => {
    when('[t0] its package.json is read', () => {
      then(
        'bhrowser is an optional peer — a consumer who never enrolls the researcher installs no browser',
        async () => {
          const pkg: {
            peerDependencies?: Record<string, string>;
            peerDependenciesMeta?: Record<string, { optional?: boolean }>;
          } = JSON.parse(
            await fs.readFile(
              path.join(__dirname, '../../../package.json'),
              'utf-8',
            ),
          );
          expect(pkg.peerDependencies?.['rhachet-roles-bhrowser']).toEqual(
            '>=0.3.0 <0.4.0', // bound: init reproduces 0.3.x's port formula (bhrowser#21)
          );
          expect(
            pkg.peerDependenciesMeta?.['rhachet-roles-bhrowser']?.optional,
          ).toEqual(true);
        },
      );
    });
  });

  given('[case4] the role definition', () => {
    when('[t0] its boot and briefs are wired', () => {
      then('it boots from the boot.yml beside it', () => {
        expect(ROLE_RESEARCHER.boot?.uri).toEqual(
          path.join(__dirname, 'boot.yml'),
        );
      });
    });
  });
});
