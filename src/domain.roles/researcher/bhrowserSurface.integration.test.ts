import * as fs from 'fs';
import * as path from 'path';
import { given, then, when } from 'test-fns';
import * as ts from 'typescript';

import { computeFooterOutput } from '@src/domain.operations/research/render/computeFooterOutput';

/**
 * .what = proves every bhrowser command the researcher teaches exists in the installed package
 * .why = the briefs and stones are prose a clone pastes; a verb, a flag, or a playbook shape that
 *        bhrowser does not ship fails on first use, and only a check against the real skills sees it
 */

const DIR_REPO = path.resolve(__dirname, '../../..');
const DIR_SKILLS = path.join(
  DIR_REPO,
  'node_modules/rhachet-roles-bhrowser/dist/domain.roles/playwright/skills',
);

// every surface a clone reads its browser commands from
const getAllTaughtFiles = (): string[] => {
  const dirBriefs = path.join(DIR_REPO, 'src/domain.roles/researcher/briefs');
  const dirStones = path.join(
    DIR_REPO,
    'src/domain.operations/research/init/templates',
  );
  const briefs = fs
    .readdirSync(dirBriefs)
    .filter((name) => name.endsWith('.md') || name.endsWith('.md.min'))
    .map((name) => path.join(dirBriefs, name));
  const stones = fs
    .readdirSync(dirStones)
    .filter((name) => name.endsWith('.stone'))
    .map((name) => path.join(dirStones, name));
  return [...briefs, ...stones];
};

/**
 * .what = extracts each `rhx browser.*` invocation a file teaches, as its tokens
 * .why = one line may hold several invocations (a table row); each ends at a backtick or a comment
 */
const getAllBrowserInvocations = (input: {
  file: string;
}): { file: string; line: number; tokens: string[] }[] => {
  const lines = fs.readFileSync(input.file, 'utf-8').split('\n');
  return lines.flatMap((text, index) =>
    [...text.matchAll(/rhx (browser\.[a-z.]+)([^`#\n]*)/g)].map((match) => ({
      file: path.relative(DIR_REPO, input.file),
      line: index + 1,
      tokens: [match[1]!, ...match[2]!.trim().split(/\s+/).filter(Boolean)],
    })),
  );
};

/**
 * .what = the skill file an invocation dispatches to, plus its alternates of `a|b` subcommands
 * .why = `browser.snapshot html` runs `browser.snapshot.html.sh`; `browser.session get` runs the
 *        session skill with subcommand `get`
 */
const getOneSkillSource = (input: { skill: string; sub: string | null }) => {
  const nested = input.sub
    ? path.join(DIR_SKILLS, `${input.skill}.${input.sub}.sh`)
    : null;
  if (nested && fs.existsSync(nested)) return fs.readFileSync(nested, 'utf-8');
  const flat = path.join(DIR_SKILLS, `${input.skill}.sh`);
  if (!fs.existsSync(flat)) return null;
  return fs.readFileSync(flat, 'utf-8');
};

/**
 * .what = the flags each `browser.session` subcommand accepts, read off its installed usage block
 * .why = the subcommands share one file but not one flag set (`get` takes no `--from`), so a
 *        whole-file flag search would pass a flag the subcommand ignores
 */
const getAllSessionFlagsBySub = (): Record<string, string[]> => {
  const source = fs.readFileSync(
    path.join(DIR_SKILLS, 'browser.session.sh'),
    'utf-8',
  );
  const usages = [
    ...source.matchAll(/^#\s+rhx browser\.session (\w+) (.*)$/gm),
  ];
  return usages.reduce<Record<string, string[]>>((acc, match) => {
    const flags = match[2]!.match(/--[a-z][a-z-]*/g) ?? [];
    return {
      ...acc,
      [match[1]!]: [...new Set([...(acc[match[1]!] ?? []), ...flags])],
    };
  }, {});
};
const SESSION_FLAGS_BY_SUB = getAllSessionFlagsBySub();

// every whole flag a skill source names; a substring match would pass `--play` for `--playbook`
const getAllFlagsInSource = (input: { source: string }): Set<string> =>
  new Set(input.source.match(/--[a-z][a-z-]*/g) ?? []);

/**
 * .what = the start and session errors the briefs and stones branch on
 * .why = a clone halts on one and degrades on another; a reworded error upstream would silently
 *        turn a halt into a degrade, so each must be both shipped by bhrowser and taught here
 */
const ERROR_SIGNATURES_TAUGHT = [
  'chromium not found',
  'failed to get ws endpoint from CDP',
  'browser already active',
  'command failed',
];

/**
 * .what = every defect in one invocation: an absent skill, an absent subcommand, an absent flag
 */
const getAllInvocationDefects = (input: { tokens: string[] }): string[] => {
  const [skill, ...rest] = input.tokens;
  const subRaw = rest[0] && !rest[0].startsWith('-') ? rest[0] : null;
  const subs = subRaw ? subRaw.split('|') : [null];
  const flags = rest
    .filter((token) => token.startsWith('--'))
    .flatMap((token) => token.split('|'));
  return subs.flatMap((sub) => {
    const source = getOneSkillSource({ skill: skill!, sub });
    if (!source) return [`skill ${skill} is not shipped`];
    if (skill === 'browser.session') {
      const allowed = sub ? SESSION_FLAGS_BY_SUB[sub] : undefined;
      if (!allowed) return [`browser.session has no subcommand ${sub}`];
      return flags
        .filter((flag) => !allowed.includes(flag))
        .map((flag) => `browser.session ${sub} takes no ${flag}`);
    }
    const shipped = getAllFlagsInSource({ source });
    return flags
      .filter((flag) => !shipped.has(flag))
      .map((flag) => `${skill}${sub ? ` ${sub}` : ''} takes no ${flag}`);
  });
};

// each typescript block a file teaches
const getAllTsBlocks = (input: { file: string }): string[] =>
  [...fs.readFileSync(input.file, 'utf-8').matchAll(/```ts\n([\s\S]*?)```/g)]
    .map((match) => match[1]!)
    .filter((block) => block.includes('page'));

/**
 * .what = the type errors a playbook block raises under a strict, node-only compile
 * .why = a playbook lands in a consumer's tree, where its `types` gate reads it; a block that
 *        leans on the dom lib or an undeclared import fails that gate on first use
 */
const getAllTypeErrorsInBlock = (input: { block: string }): string[] => {
  const fileName = path.join(DIR_REPO, '.play/temporary/clamp.play.ts');
  const options: ts.CompilerOptions = {
    strict: true,
    noEmit: true,
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    lib: ['lib.es2022.d.ts'], // no dom
    types: [],
  };
  const host = ts.createCompilerHost(options);
  const getSourceFileDefault = host.getSourceFile;
  host.getSourceFile = (name, languageVersion, ...rest) =>
    name === fileName
      ? ts.createSourceFile(name, input.block, languageVersion)
      : getSourceFileDefault(name, languageVersion, ...rest);
  const fileExistsDefault = host.fileExists;
  host.fileExists = (name) => name === fileName || fileExistsDefault(name);
  const program = ts.createProgram([fileName], options, host);
  return ts
    .getPreEmitDiagnostics(program)
    .map((diagnostic) =>
      ts.flattenDiagnosticMessageText(diagnostic.messageText, '\n'),
    );
};

/**
 * .what = the `action` a taught playbook block exports, transpiled and loaded in memory
 * .why = a playbook's order of moves and its failure path can be run against a fake page, with
 *        no browser — the parts a type check cannot see
 */
const getOneActionFromBlock = (input: {
  block: string;
}): ((input: { page: unknown }) => Promise<Record<string, unknown>>) => {
  const js = ts.transpileModule(input.block, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    },
  }).outputText;
  const exportsLoaded: { action?: unknown } = {};
  new Function('exports', js)(exportsLoaded);
  if (typeof exportsLoaded.action !== 'function')
    throw new Error('the block exports no action');
  return exportsLoaded.action as (input: {
    page: unknown;
  }) => Promise<Record<string, unknown>>;
};

/**
 * .what = a fake page of folds: each fold holds a sentence, may sit inside another fold, and may
 *         sit under an overlay that makes its click time out
 * .why = the shapes #598 names — a nested accordion, a covered toggle — without a browser
 * .note = it models playwright's lazy locator: `nth(i)` and each handle `all()` returns resolve
 *         against the set of matches at click time, as `locator.all()` does in playwright-core
 *         (`new Array(await this.count()).fill(0).map((e, i) => this.nth(i))`). an index past the
 *         set, or a covered fold, waits out its timeout and throws; each such wait is logged
 * .mock = the browser page that `rhx browser.action` would drive
 * .why-mock = a real page needs `browser.start`, which needs `playwright` resolvable in this repo
 *         and chromium on the runner. this repo carries neither, by the owner's ruling (route
 *         fulcrum F13, option b): the playbook is proven here against this model, not live
 * .real = the real half of this file reads the installed `rhachet-roles-bhrowser`: every taught
 *         verb, flag, and error string (`[case1]`). the live smoke, should the ruling turn, is
 *         written in `.dream/v2026_10_12.fix.researcher-expander-playbook-smoke-against-a-fixture.md`
 */
const genFakePageOfFolds = (input: {
  folds: {
    id: string;
    kind: 'details' | 'aria' | 'aria-link'; // aria-link = an `<a href aria-expanded>`
    parent: string | null;
    covered: boolean;
    sentence: string;
    navigatesTo?: string; // a click that leaves the page, to this url
  }[];
}) => {
  const opened = new Set<string>();
  const events: string[] = [];
  const clicksFailed: string[] = [];
  const state = { url: 'https://help.example.com/answer', left: false };
  const isShown = (parent: string | null): boolean =>
    parent === null || opened.has(parent);
  const isMatched = (input: { kind: string; selector: string }): boolean => {
    if (input.kind === 'details') return input.selector.includes('details');
    if (input.kind === 'aria') return input.selector.includes('aria-expanded');
    // a link carries aria-expanded too, unless the selector excludes links
    return (
      input.selector.includes('aria-expanded') &&
      !input.selector.includes(':not(a[href])')
    );
  };
  const getAllMatches = (selector: string) =>
    state.left
      ? []
      : input.folds
          .filter((fold) => isMatched({ kind: fold.kind, selector }))
          .filter((fold) => !opened.has(fold.id) && isShown(fold.parent));
  const genNth = (selector: string, index: number) => ({
    click: async () => {
      const fold = getAllMatches(selector)[index];
      if (!fold) {
        clicksFailed.push(`timeout: no match at ${index}`);
        throw new Error('timeout exceeded');
      }
      if (fold.covered) {
        clicksFailed.push(`timeout: ${fold.id} is covered`);
        throw new Error('timeout exceeded');
      }
      opened.add(fold.id);
      if (fold.navigatesTo) {
        state.url = fold.navigatesTo;
        state.left = true;
      }
    },
  });
  const page = {
    goto: async (url: string) => {
      events.push(`goto ${url}`);
    },
    waitForLoadState: async () => {
      events.push('load');
    },
    locator: (selector: string) => ({
      count: async () => getAllMatches(selector).length,
      nth: (index: number) => genNth(selector, index),
      all: async () =>
        getAllMatches(selector).map((_, index) => genNth(selector, index)),
    }),
    url: () => {
      events.push('url');
      return state.url;
    },
    innerText: async () => {
      events.push('text');
      if (state.left) return 'another page entirely';
      return input.folds
        .filter((fold) => opened.has(fold.id))
        .map((fold) => fold.sentence)
        .join('\n');
    },
  };
  return { page, events, clicksFailed };
};

// four sibling folds, none covered: a healthy faq
const FOLDS_HEALTHY = ['a', 'b', 'c', 'd'].map((id) => ({
  id,
  kind: 'aria' as const,
  parent: null,
  covered: false,
  sentence: `answer ${id}`,
}));

describe('bhrowserSurface', () => {
  given('[case1] the researcher briefs and the route stones', () => {
    const files = getAllTaughtFiles();
    const invocations = files.flatMap((file) =>
      getAllBrowserInvocations({ file }),
    );

    when('[t0] each `rhx browser.*` invocation is read', () => {
      then('the clamp found invocations to check', () => {
        expect(invocations.length).toBeGreaterThan(10);
      });

      then('each names a skill, subcommand, and flag bhrowser ships', () => {
        const defects = invocations.flatMap((invocation) =>
          getAllInvocationDefects({ tokens: invocation.tokens }).map(
            (defect) => `${invocation.file}:${invocation.line} — ${defect}`,
          ),
        );
        expect(defects).toEqual([]);
      });

      then('each playbook path is absolute, under .play/temporary/', () => {
        // bhrowser 0.1.0 passes --play straight to import(): a relative path fails
        const defects = invocations
          .filter((invocation) => invocation.tokens.includes('--play'))
          .map((invocation) => ({
            ...invocation,
            play: invocation.tokens[invocation.tokens.indexOf('--play') + 1],
          }))
          .filter(
            (invocation) =>
              !invocation.play?.startsWith('"$PWD/.play/temporary/'),
          )
          .map(
            (invocation) =>
              `${invocation.file}:${invocation.line} — ${invocation.play}`,
          );
        expect(defects).toEqual([]);
      });
    });

    when('[t1] each taught playbook is read', () => {
      then(
        'each exports the `action` bhrowser requires, never a default',
        () => {
          const defects = files.flatMap((file) =>
            getAllTsBlocks({ file })
              .filter(
                (block) =>
                  !block.includes('export const action') ||
                  block.includes('export default'),
              )
              .map(() => path.relative(DIR_REPO, file)),
          );
          expect(defects).toEqual([]);
        },
      );

      then(
        'the booted .min of each read rule carries its playbook, not only the full brief',
        () => {
          const dirBriefs = path.join(
            DIR_REPO,
            'src/domain.roles/researcher/briefs',
          );
          const blocksPerMin = [
            ['rule.always.reach-for-bhrowser.md.min', '.search.play.ts'],
            ['rule.always.enumerate-before-an-absence-claim.md.min', 'getShut'],
          ].map(([name, marker]) => ({
            name,
            found: getAllTsBlocks({ file: path.join(dirBriefs, name!) }).some(
              (block) => block.includes(marker!),
            ),
          }));
          expect(blocksPerMin.filter(({ found }) => !found)).toEqual([]);
        },
      );

      then('the clamp found playbooks to check', () => {
        const count = files.flatMap((file) => getAllTsBlocks({ file })).length;
        expect(count).toBeGreaterThan(1);
      });

      then(
        'no playbook imports a package, so a consumer lint never sees an undeclared dep',
        () => {
          const defects = files.flatMap((file) =>
            getAllTsBlocks({ file })
              .filter((block) => /^import /m.test(block))
              .map(() => path.relative(DIR_REPO, file)),
          );
          expect(defects).toEqual([]);
        },
      );

      then(
        'each type-checks strict with no dom lib, so a node-only consumer compiles it',
        () => {
          const defects = files.flatMap((file) =>
            getAllTsBlocks({ file }).flatMap((block) =>
              getAllTypeErrorsInBlock({ block }).map(
                (error) => `${path.relative(DIR_REPO, file)} — ${error}`,
              ),
            ),
          );
          expect(defects).toEqual([]);
        },
      );

      then('the type check has teeth: a dom read fails it', () => {
        const errors = getAllTypeErrorsInBlock({
          block: `export const action = async () => document.title;`,
        });
        expect(errors.join('\n')).toContain("Cannot find name 'document'");
      });

      then(
        'each reads its text before its url, so the url vouches for it',
        () => {
          const defects = files.flatMap((file) =>
            getAllTsBlocks({ file })
              .filter((block) =>
                /url: input\.page\.url\(\),\s*text: await/.test(block),
              )
              .map(() => path.relative(DIR_REPO, file)),
          );
          expect(defects).toEqual([]);
        },
      );
    });

    when('[t2] the error signatures a clone branches on are read', () => {
      const taught = files.map((file) => fs.readFileSync(file, 'utf-8'));
      const shipped = fs
        .readdirSync(DIR_SKILLS)
        .filter((name) => name.endsWith('.sh'))
        .map((name) => fs.readFileSync(path.join(DIR_SKILLS, name), 'utf-8'));

      then('each is still emitted by the installed bhrowser', () => {
        const absent = ERROR_SIGNATURES_TAUGHT.filter(
          (signature) => !shipped.some((source) => source.includes(signature)),
        );
        expect(absent).toEqual([]);
      });

      then('each is taught by a brief or a stone', () => {
        const absent = ERROR_SIGNATURES_TAUGHT.filter(
          (signature) => !taught.some((text) => text.includes(signature)),
        );
        expect(absent).toEqual([]);
      });
    });

    when('[t3] the session skill usage is read', () => {
      then('each subcommand the briefs use has a usage line to read', () => {
        expect(Object.keys(SESSION_FLAGS_BY_SUB).sort()).toEqual([
          'del',
          'get',
          'set',
        ]);
        expect(SESSION_FLAGS_BY_SUB.get).not.toContain('--from');
      });
    });
  });

  given('[case2] the expand playbook the absence rule teaches', () => {
    const dirBriefs = path.join(DIR_REPO, 'src/domain.roles/researcher/briefs');
    const actions = [
      'rule.always.enumerate-before-an-absence-claim.md',
      'rule.always.enumerate-before-an-absence-claim.md.min',
    ].flatMap((name) =>
      getAllTsBlocks({ file: path.join(dirBriefs, name) }).map((block) => ({
        name,
        action: getOneActionFromBlock({ block }),
      })),
    );

    when('[t0] the brief and its .min are read', () => {
      then('each teaches one expand playbook', () => {
        expect(actions.map(({ name }) => name)).toEqual([
          'rule.always.enumerate-before-an-absence-claim.md',
          'rule.always.enumerate-before-an-absence-claim.md.min',
        ]);
      });
    });

    when('[t1] a page hides its answer in a fold nested inside a fold', () => {
      then('each opens both folds and reads the answer', async () => {
        for (const { name, action } of actions) {
          const { page } = genFakePageOfFolds({
            folds: [
              {
                id: 'outer',
                kind: 'details',
                parent: null,
                covered: false,
                sentence: 'payment methods',
              },
              {
                id: 'inner',
                kind: 'aria',
                parent: 'outer',
                covered: false,
                sentence: 'prepaid cards are not accepted for postpay',
              },
            ],
          });
          const result = await action({ page });
          expect({ name, shut: result.shut, text: result.text }).toEqual({
            name,
            shut: 0,
            text: 'payment methods\nprepaid cards are not accepted for postpay',
          });
        }
      });

      then(
        'each waits for the load, notes the url it expands from, reads the text, and reads the url last',
        async () => {
          for (const { name, action } of actions) {
            const { page, events } = genFakePageOfFolds({ folds: [] });
            await action({ page });
            expect({ name, events: events.slice(1) }).toEqual({
              name,
              events: ['load', 'url', 'text', 'url'],
            });
          }
        },
      );
    });

    when('[t2] the single-pass playbook the brief once taught runs', () => {
      then('it misses the nested answer', async () => {
        const actionSinglePass = getOneActionFromBlock({
          block: `export const action = async (input: { page: any }) => {
  await input.page.goto('https://help.example.com/answer');
  await input.page.waitForLoadState('load');
  const toggles = [
    ...(await input.page.locator('details:not([open]) > summary:visible').all()),
    ...(await input.page.locator('[aria-expanded="false"]:visible').all()),
  ];
  for (const toggle of toggles) await toggle.click();
  const text = await input.page.innerText('body');
  return { url: input.page.url(), text };
};`,
        });
        const { page } = genFakePageOfFolds({
          folds: [
            {
              id: 'outer',
              kind: 'details',
              parent: null,
              covered: false,
              sentence: 'payment methods',
            },
            {
              id: 'inner',
              kind: 'aria',
              parent: 'outer',
              covered: false,
              sentence: 'prepaid cards are not accepted for postpay',
            },
          ],
        });
        const result = await actionSinglePass({ page });
        expect(result.text).toEqual('payment methods');
      });
    });

    when('[t3] an overlay covers one fold', () => {
      then(
        'each finishes the read and reports the fold that stayed shut',
        async () => {
          for (const { name, action } of actions) {
            const { page } = genFakePageOfFolds({
              folds: [
                {
                  id: 'open-me',
                  kind: 'aria',
                  parent: null,
                  covered: false,
                  sentence: 'fees',
                },
                {
                  id: 'under-banner',
                  kind: 'details',
                  parent: null,
                  covered: true,
                  sentence: 'refunds',
                },
              ],
            });
            const result = await action({ page });
            expect({ name, shut: result.shut, text: result.text }).toEqual({
              name,
              shut: 1,
              text: 'fees',
            });
          }
        },
      );

      then('each waits out the covered fold once, never again', async () => {
        for (const { name, action } of actions) {
          const { page, clicksFailed } = genFakePageOfFolds({
            folds: [
              {
                id: 'under-banner',
                kind: 'details',
                parent: null,
                covered: true,
                sentence: 'refunds',
              },
              {
                id: 'open-me',
                kind: 'aria',
                parent: null,
                covered: false,
                sentence: 'fees',
              },
            ],
          });
          const result = await action({ page });
          expect({ name, clicksFailed, text: result.text }).toEqual({
            name,
            clicksFailed: ['timeout: under-banner is covered'],
            text: 'fees',
          });
        }
      });
    });

    when('[t4] a menu link carries aria-expanded beside a real fold', () => {
      then(
        'each leaves the link alone, so the page never changes',
        async () => {
          for (const { name, action } of actions) {
            const { page } = genFakePageOfFolds({
              folds: [
                {
                  id: 'menu',
                  kind: 'aria-link',
                  parent: null,
                  covered: false,
                  sentence: 'menu',
                  navigatesTo: 'https://help.example.com/other',
                },
                {
                  id: 'fees',
                  kind: 'aria',
                  parent: null,
                  covered: false,
                  sentence: 'fees',
                },
              ],
            });
            const result = await action({ page });
            expect({ name, ...result }).toMatchObject({
              name,
              url: 'https://help.example.com/answer',
              urlExpandFrom: 'https://help.example.com/answer',
              text: 'fees',
              shut: 0,
            });
          }
        },
      );
    });

    when('[t5] a toggle that is no link still navigates on click', () => {
      then(
        'each returns a url apart from the one it expanded from, so the read is refused',
        async () => {
          for (const { name, action } of actions) {
            const { page } = genFakePageOfFolds({
              folds: [
                {
                  id: 'show-more',
                  kind: 'aria',
                  parent: null,
                  covered: false,
                  sentence: 'show more',
                  navigatesTo: 'https://help.example.com/answer/page-2',
                },
              ],
            });
            const result = await action({ page });
            // same host, new path: the host check alone would read on
            expect({ name, ...result }).toMatchObject({
              name,
              urlExpandFrom: 'https://help.example.com/answer',
              url: 'https://help.example.com/answer/page-2',
            });
          }
        },
      );
    });

    when('[t6] a healthy faq of four sibling folds', () => {
      then(
        'each opens all four with zero failed clicks, so no click waits out a timeout',
        async () => {
          for (const { name, action } of actions) {
            const { page, clicksFailed } = genFakePageOfFolds({
              folds: FOLDS_HEALTHY,
            });
            const result = await action({ page });
            expect({ name, shut: result.shut, clicksFailed }).toEqual({
              name,
              shut: 0,
              clicksFailed: [],
            });
          }
        },
      );
    });

    when(
      '[t7] the pass-based playbook that held handles across clicks runs',
      () => {
        then(
          'its handles go stale as folds open, and half its clicks time out',
          async () => {
            const actionPasses = getOneActionFromBlock({
              block: `export const action = async (input: { page: any }) => {
  await input.page.goto('https://help.example.com/answer');
  await input.page.waitForLoadState('load');
  const getAllShut = async () => [
    ...(await input.page.locator('details:not([open]) > summary:visible').all()),
    ...(await input.page.locator('[aria-expanded="false"]:visible').all()),
  ];
  for (let pass = 1; pass <= 5; pass++) {
    const toggles = await getAllShut();
    if (toggles.length === 0) break;
    for (const toggle of toggles) await toggle.click().catch(() => undefined);
  }
  const shut = (await getAllShut()).length;
  const text = await input.page.innerText('body');
  return { url: input.page.url(), shut, text };
};`,
            });
            const { page, clicksFailed } = genFakePageOfFolds({
              folds: FOLDS_HEALTHY,
            });
            await actionPasses({ page });
            expect(clicksFailed.length).toEqual(3);
          },
        );
      },
    );
  });

  given('[case3] the init.research footer and the reach brief', () => {
    when('[t0] the footer setup commands are read', () => {
      // the footer leaves that are commands, not labels
      const commands = computeFooterOutput({ wishPathRel: 'x/0.wish.md' })
        .split('\n')
        .map((line) =>
          line.match(/[├└]─ (?:on (?:npm|pnpm): )?((?:npm|npx|pnpm) .*)$/),
        )
        .filter((match): match is RegExpMatchArray => !!match)
        .map((match) => match[1]!.trim());

      then('the footer carries the setup commands, npm and pnpm', () => {
        expect(commands).toEqual([
          'npm install --save-dev rhachet-roles-bhrowser@0.1',
          'pnpm add -D rhachet-roles-bhrowser@0.1 playwright',
          'npx rhachet roles link --repo bhrowser --role playwright',
          'npx playwright install chromium',
        ]);
      });

      then(
        'each install pins the minor the peer range allows, so a later minor never breaks it',
        () => {
          // the peer range is a floor and a cap one minor up: `>=0.1.0 <0.2.0`
          const pkg = JSON.parse(
            fs.readFileSync(path.join(DIR_REPO, 'package.json'), 'utf-8'),
          ) as { peerDependencies: Record<string, string> };
          const range = pkg.peerDependencies['rhachet-roles-bhrowser']!.match(
            /^>=(\d+)\.(\d+)\.0 <(\d+)\.(\d+)\.0$/,
          );
          expect(range).not.toBeNull();
          const [, floorMajor, floorMinor, capMajor, capMinor] = range!;
          expect(`${capMajor}.${capMinor}`).toEqual(
            `${floorMajor}.${Number(floorMinor) + 1}`,
          );

          // each install names `@<major>.<minor>`, which npm reads as that minor's latest patch
          const pins = commands
            .filter((command) => /install|add/.test(command))
            .map(
              (command) => command.match(/rhachet-roles-bhrowser@(\S+)/)?.[1],
            );
          expect(pins).toEqual([
            `${floorMajor}.${floorMinor}`,
            `${floorMajor}.${floorMinor}`,
          ]);
        },
      );

      then(
        'the reach brief and its .min teach each one, so the two never drift',
        () => {
          const dirBriefs = path.join(
            DIR_REPO,
            'src/domain.roles/researcher/briefs',
          );
          for (const name of [
            'rule.always.reach-for-bhrowser.md',
            'rule.always.reach-for-bhrowser.md.min',
          ]) {
            const brief = fs.readFileSync(path.join(dirBriefs, name), 'utf-8');
            for (const command of commands) expect(brief).toContain(command);
          }
        },
      );
    });
  });
});
