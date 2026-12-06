import { asDidYouKnowLines } from '@src/domain.operations/asDidYouKnowLines';

/**
 * .what = compute footer output with relative wish path and bhrowser guidance
 * .why = easy-to-copy path for open of the wish file, plus static guidance on
 *        where the probes' web path lives and how to set it up
 * .note = the guidance never checks the environment; it is the same every time
 */
export const computeFooterOutput = (input: {
  wishPathRel: string;
  opener?: string;
  openerFailed?: string;
}): string => {
  const dim = '\x1b[2m';
  const reset = '\x1b[0m';

  // the wish's own leaf: where it opened, or that the open failed. it hangs under the wish, so
  // it reads as about the wish, never about the setup below
  const wishLeaf = (() => {
    if (input.opener) return `opened in ${input.opener}`;
    if (input.openerFailed)
      return `could not open in ${input.openerFailed}; open it by hand`;
    return null;
  })();

  // the wish block: the wish path and its leaf; with no leaf, the tree closes on the wish, and
  // the --open move rides its own block (rule.require.coconut-hints)
  const linesWish = wishLeaf
    ? [
        `🔭 reach for the stars,`,
        `   ├─ ${input.wishPathRel}`,
        `   └─ ${dim}${wishLeaf}${reset}`,
      ]
    : [
        `🔭 reach for the stars,`,
        `   └─ ${input.wishPathRel}`,
        ...asDidYouKnowLines({
          rows: ['add --open <editor> to open the wish automatically'],
        }),
      ];

  // the web-read guidance, its own rooted block, so the wish block above reads as it always did
  const linesGuidance = [
    `🔭 the probes read the web through bhrowser, headful`,
    `   ├─ linux only: bhrowser 0.1.x needs fuser and grep -oP; on mac or windows the probes cannot run`,
    `   ├─ not installed? install the package`,
    `   │  ├─ on npm: npm install --save-dev rhachet-roles-bhrowser@0.1`,
    `   │  └─ on pnpm: pnpm add -D rhachet-roles-bhrowser@0.1 playwright`,
    `   ├─ not linked? link the playwright role`,
    `   │  └─ npx rhachet roles link --repo bhrowser --role playwright`,
    `   ├─ no chromium? install the binary`,
    `   │  └─ npx playwright install chromium`,
    `   ├─ allow these in the clone's settings (permissions.allow), or each probe stalls on a prompt`,
    `   │  ├─ Edit(.play/temporary/**)`,
    `   │  ├─ Bash(rhx browser*)`,
    `   │  └─ Bash(rhx rmsafe*)`,
    `   │     └─ rmsafe ships with the ehmpathy mechanic role`,
    `   └─ gitignore its scratch: .play/temporary/ and .cache/browser.*/`,
  ];

  return [...linesWish, '', ...linesGuidance].join('\n');
};
