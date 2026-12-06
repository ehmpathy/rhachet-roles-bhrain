import { given, then, when } from 'test-fns';

import { computeFooterOutput } from './computeFooterOutput';

describe('computeFooterOutput', () => {
  given('[case1] no opener provided', () => {
    when('[t0] wishPathRel is provided', () => {
      then(
        'renders path, then the --open move as its own did-you-know block',
        () => {
          const result = computeFooterOutput({
            wishPathRel: '.research/v2026_02_10.consensus/0.wish.md',
          });

          expect(result).toContain('🔭 reach for the stars,');
          expect(result).toContain('.research/v2026_02_10.consensus/0.wish.md');
          expect(result).toContain(
            '\n\n✨ did you know?\n   └─ add --open <editor> to open the wish automatically',
          );
          expect(result).not.toContain('tip:');
        },
      );
    });
  });

  given('[case2] opener provided', () => {
    when('[t0] opener is codium', () => {
      then('renders path with opener confirmation', () => {
        const result = computeFooterOutput({
          wishPathRel: '.research/v2026_02_10.consensus/0.wish.md',
          opener: 'codium',
        });

        expect(result).toContain('🔭 reach for the stars,');
        expect(result).toContain('.research/v2026_02_10.consensus/0.wish.md');
        expect(result).toContain('opened in codium');
        expect(result).not.toContain('tip:');
      });
    });

    when('[t1] opener is vim', () => {
      then('renders with vim opener', () => {
        const result = computeFooterOutput({
          wishPathRel: '.research/v2026_02_10.vim-mode/0.wish.md',
          opener: 'vim',
        });

        expect(result).toContain('opened in vim');
      });
    });

    when('[t2] the opener was tried and failed', () => {
      then('the leaf says the open failed, never the tip to use --open', () => {
        const result = computeFooterOutput({
          wishPathRel: '.research/v2026_02_10.vim-mode/0.wish.md',
          openerFailed: 'false',
        });

        expect(result).toContain('could not open in false; open it by hand');
        expect(result).not.toContain('tip: add --open');
        expect(result).not.toContain('opened in');
      });
    });
  });

  given('[case3] tree structure', () => {
    when('[t0] output is generated', () => {
      then('uses correct tree branches', () => {
        const result = computeFooterOutput({
          wishPathRel: '.research/v2026_02_10.test/0.wish.md',
          opener: 'vim',
        });

        const lines = result.split('\n');
        expect(lines[0]).toContain('🔭');
        expect(lines[1]).toContain('├─');
        expect(lines[2]).toContain('└─');
      });

      then(
        'the guidance is its own rooted block, apart from the wish block',
        () => {
          const result = computeFooterOutput({
            wishPathRel: '.research/v2026_02_10.test/0.wish.md',
          });

          // pin the whole shape: the wish closes its tree, the --open move rides its own
          // did-you-know block, a blank, then the guidance block and its fourteen leaves
          const lines = result.split('\n').slice(2);
          const head = result.split('\n').slice(0, 2);
          expect(head[0]).toEqual('🔭 reach for the stars,');
          expect(head[1]).toMatch(/^ {3}└─ /);
          expect(lines.slice(0, 3)).toEqual([
            '',
            '✨ did you know?',
            '   └─ add --open <editor> to open the wish automatically',
          ]);
          expect(lines).toHaveLength(19);
          expect(lines[3]).toEqual('');
          expect(lines[4]).toEqual(
            '🔭 the probes read the web through bhrowser, headfull as a ghost',
          );
          expect(lines[5]).toMatch(/^ {3}├─ linux only/);
          expect(lines[6]).toMatch(/^ {3}├─ /);
          expect(lines[7]).toMatch(/^ {3}│ {2}├─ on npm: /);
          expect(lines[8]).toMatch(/^ {3}│ {2}└─ on pnpm: /);
          expect(lines[9]).toMatch(/^ {3}├─ /);
          expect(lines[10]).toMatch(/^ {3}│ {2}└─ /);
          expect(lines[11]).toMatch(/^ {3}├─ /);
          expect(lines[12]).toMatch(/^ {3}│ {2}└─ /);
          expect(lines[13]).toMatch(/^ {3}├─ allow these/);
          expect(lines[14]).toMatch(/^ {3}│ {2}├─ /);
          expect(lines[15]).toMatch(/^ {3}│ {2}├─ /);
          expect(lines[16]).toMatch(/^ {3}│ {2}└─ /);
          expect(lines[17]).toMatch(/^ {3}│ {5}└─ .*mechanic role/);
          expect(lines[18]).toMatch(/^ {3}└─ gitignore/);
        },
      );
    });
  });

  given('[case4] bhrowser guidance', () => {
    when('[t0] output is generated, with or without an opener', () => {
      then(
        'names bhrowser headfull as a ghost, with the install, link, and chromium commands',
        () => {
          const withTip = computeFooterOutput({
            wishPathRel: '.research/v2026_02_10.test/0.wish.md',
          });
          const withOpener = computeFooterOutput({
            wishPathRel: '.research/v2026_02_10.test/0.wish.md',
            opener: 'vim',
          });

          for (const result of [withTip, withOpener]) {
            expect(result).toContain(
              'the probes read the web through bhrowser, headfull as a ghost',
            );
            expect(result).toContain(
              'npm install --save-dev rhachet-roles-bhrowser@0.3',
            );
            expect(result).toContain(
              'npx rhachet roles link --repo bhrowser --role playwright',
            );
            expect(result).toContain('npx playwright install chromium');
            // pnpm hoists no playwright, so without this line start dies bare
            expect(result).toContain(
              'pnpm add -D rhachet-roles-bhrowser@0.3 playwright',
            );
            expect(result).toContain('.play/temporary/ and .cache/browser.*/');
            // off linux, start fails bare; the human must learn that before the loop
            expect(result).toContain('linux only');
            // a probe subagent cannot answer a permission prompt; the human grants these up front
            expect(result).toContain('Edit(.play/temporary/**)');
            expect(result).toContain('Bash(rhx browser*)');
            expect(result).toContain('Bash(rhx rmsafe*)');
            expect(result).not.toContain('Write(');
          }
        },
      );

      then('the guidance is static — identical across calls', () => {
        const footerFirst = computeFooterOutput({ wishPathRel: 'a/0.wish.md' });
        const footerSecond = computeFooterOutput({
          wishPathRel: 'b/0.wish.md',
        });
        const guidanceOf = (input: { text: string }) =>
          input.text
            .split('\n')
            .filter((line) => line.includes('bhrowser'))
            .join('\n');
        expect(guidanceOf({ text: footerFirst })).toEqual(
          guidanceOf({ text: footerSecond }),
        );
      });
    });
  });
});
