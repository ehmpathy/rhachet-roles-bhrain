import * as fs from 'fs/promises';
import * as path from 'path';
import { given, then, when } from 'test-fns';

import { computeFooterOutput } from '../render/computeFooterOutput';
import {
  getAllProbeSessionNames,
  PROBE_QUESTIONS_PER_ROUND_MAX,
} from './getAllProbeSessionNames';

/**
 * .what = find the lines of a stone that direct a reach for websearch or webfetch
 * .why = a stone may name the two tools to forbid them; it may never send a probe to them
 */
const getAllLinesThatDirectSearchApis = (input: { text: string }): string[] =>
  input.text
    .split('\n')
    .filter((line) => /\b(websearch|webfetch)\b/i.test(line))
    .filter((line) => !/\b(never|forbid)\b/i.test(line));

/**
 * .what = find filenames in a stone that carry a bracketed doctype
 * .why = `[article]` is a glob character set, so a bracketed filename is unmatchable
 */
const getAllBracketedFilenames = (input: { text: string }): string[] =>
  input.text.match(/[\w.{}-]*\[[a-z{}]+\][\w.{}-]*\.md/g) ?? [];

const TEMPLATES_DIR = path.join(__dirname, 'templates');

describe('initResearchDir.templates', () => {
  given('[case1] the research route templates', () => {
    when('[t0] every stone is read', () => {
      then('no stone directs a reach for websearch or webfetch', async () => {
        const stones = (await fs.readdir(TEMPLATES_DIR)).filter((f) =>
          f.endsWith('.stone'),
        );
        expect(stones.length).toBeGreaterThan(0);

        for (const stone of stones) {
          const text = await fs.readFile(
            path.join(TEMPLATES_DIR, stone),
            'utf-8',
          );
          expect({
            stone,
            lines: getAllLinesThatDirectSearchApis({ text }),
          }).toEqual({ stone, lines: [] });
        }
      });
    });

    when('[t1] the external aim and emit stones are read', () => {
      then('both reach the web through bhrowser in HEADFUL mode', async () => {
        for (const stone of [
          '1.2.probes.aim.external.stone',
          '2.probes.emit.stone',
        ]) {
          const text = await fs.readFile(
            path.join(TEMPLATES_DIR, stone),
            'utf-8',
          );
          expect(text).toContain('rhx browser.start --mode HEADFUL');
        }
      });

      then(
        'both open only the session names init stamps, and check each landed url',
        async () => {
          for (const stone of [
            '1.2.probes.aim.external.stone',
            '2.probes.emit.stone',
            '4.probes.remit.stone',
          ]) {
            const text = await fs.readFile(
              path.join(TEMPLATES_DIR, stone),
              'utf-8',
            );
            // the prefix is drawn so each name holds its own port; a probe-chosen name would not
            expect(text).toContain('$SESSION_PREFIX-');
            expect(text).not.toMatch(/--session <[a-z]+>/);
            expect(text).not.toContain('<slug>');
          }
          const emit = await fs.readFile(
            path.join(TEMPLATES_DIR, '2.probes.emit.stone'),
            'utf-8',
          );
          expect(emit).toContain('the url the playbook returned');
        },
      );

      then(
        'the caps each stone states are the caps the session names were drawn for',
        async () => {
          for (const stone of ['2.probes.emit.stone', '4.probes.remit.stone']) {
            const text = await fs.readFile(
              path.join(TEMPLATES_DIR, stone),
              'utf-8',
            );
            // a cap above the drawn names would send a probe to a name no draw checked
            expect(text).toContain(
              `at most ${PROBE_QUESTIONS_PER_ROUND_MAX} ${stone.startsWith('2') ? 'questions' : 'gaps'} per batch`,
            );
            // a held window stays on the human's screen, so it counts toward the cap
            expect(text).toContain('at most 5 windows open at once');
            expect(text).toMatch(/held window counts|held at a wall counts/);
          }
        },
      );

      then(
        'every session name a stone opens is one the prefix draw checked',
        async () => {
          const namesDrawn = new Set(getAllProbeSessionNames({ prefix: 'p' }));
          for (const stone of [
            '1.2.probes.aim.external.stone',
            '2.probes.emit.stone',
            '4.probes.remit.stone',
          ]) {
            const text = await fs.readFile(
              path.join(TEMPLATES_DIR, stone),
              'utf-8',
            );
            // expand each `<N>` / `<K>` across the cap; a name outside the draw may share a port
            const tokens = [
              ...text.matchAll(/\$SESSION_PREFIX(-[a-z0-9]+(?:-q<[NK]>)?)/g),
            ].map((match) => match[1]!);
            expect(tokens.length).toBeGreaterThan(0);
            const namesOpened = tokens.flatMap((token) =>
              /<[NK]>$/.test(token)
                ? Array.from(
                    { length: PROBE_QUESTIONS_PER_ROUND_MAX },
                    (_, index) =>
                      `p${token.replace(/<[NK]>$/, `${index + 1}`)}`,
                  )
                : [`p${token}`],
            );
            expect({
              stone,
              outside: namesOpened.filter((name) => !namesDrawn.has(name)),
            }).toEqual({ stone, outside: [] });
          }
        },
      );

      then(
        'every halt in a driven route is `--as blocked` on the stone it sits in',
        async () => {
          for (const stone of [
            '1.2.probes.aim.external.stone',
            '2.probes.emit.stone',
            '4.probes.remit.stone',
          ]) {
            const text = await fs.readFile(
              path.join(TEMPLATES_DIR, stone),
              'utf-8',
            );
            // the wall ask and the not-set-up halt, so no hook pushes past either
            const stonesNamed = [
              ...text.matchAll(
                /rhx route\.stone\.set --stone\s+([0-9.a-z]+)\s+--as blocked/g,
              ),
            ].map((match) => match[1]);
            expect(stonesNamed.length).toBeGreaterThan(0);
            expect(new Set(stonesNamed)).toEqual(
              new Set([stone.replace(/\.stone$/, '')]),
            );
            expect(text).toContain('not set up');
          }
        },
      );

      then(
        'each halting stone names its articulation file and the challenge before the halt',
        async () => {
          for (const stone of [
            '1.2.probes.aim.external.stone',
            '2.probes.emit.stone',
            '4.probes.remit.stone',
          ]) {
            const text = await fs.readFile(
              path.join(TEMPLATES_DIR, stone),
              'utf-8',
            );
            // the first `--as blocked` is a challenge; only the file plus a second call record it
            expect(text).toContain(
              `$RESEARCH_DIR_REL/blocker/${stone.replace(/\.stone$/, '')}.md`,
            );
            expect(text).toMatch(/first\s+call\s+is\s+a\s+challenge/);
            expect(text).toMatch(/next\s+`--as`\s+you\s+set/);
          }
        },
      );

      then(
        'emit and remit persist a walled probe and its held window',
        async () => {
          for (const stone of ['2.probes.emit.stone', '4.probes.remit.stone']) {
            const text = await fs.readFile(
              path.join(TEMPLATES_DIR, stone),
              'utf-8',
            );
            // a re-dispatch reads what a walled probe wrote; a long wait can outlast the context
            expect(text).toMatch(/yield\s+so\s+far/);
            expect(text).toMatch(/mark\s+that\s+window\s*\n?\s*held/);
            // the tool, the mode, and the four row statuses, so later stones can grade each row
            expect(text).toContain('bhrowser (HEADFUL)');
            for (const status of [
              '`read`',
              '`could not find`',
              '`unverifiable from public pages`',
              '`unreachable, wall = <kind>`',
            ])
              expect(text).toContain(status);
          }
        },
      );

      then(
        'each probe stone deletes the session profile, with a flag rhx passes through',
        async () => {
          for (const stone of [
            '1.2.probes.aim.external.stone',
            '2.probes.emit.stone',
            '4.probes.remit.stone',
          ]) {
            const text = await fs.readFile(
              path.join(TEMPLATES_DIR, stone),
              'utf-8',
            );
            // the profile holds each site's cookies; rhx reads a bare `-r` as `--role`
            expect(text).toMatch(
              /rhx rmsafe --path '\.cache\/browser\.\$SESSION_PREFIX-[^']+' --recursive/,
            );
            expect(text).not.toMatch(/rhx rmsafe -r\b/);
          }
        },
      );

      then(
        'a probe that resumes a cleared window never restarts or refreshes it',
        async () => {
          for (const stone of [
            '1.2.probes.aim.external.stone',
            '2.probes.emit.stone',
            '4.probes.remit.stone',
          ]) {
            const text = await fs.readFile(
              path.join(TEMPLATES_DIR, stone),
              'utf-8',
            );
            expect(text).toMatch(/skip\s+`browser\.start`/);
            expect(text).toMatch(/never\s+`--refresh`/);
          }
          for (const stone of [
            '1.2.probes.aim.external.stone',
            '2.probes.emit.stone',
          ]) {
            const text = await fs.readFile(
              path.join(TEMPLATES_DIR, stone),
              'utf-8',
            );
            // bhrowser's own words for a live session; the stone must say it means proceed
            expect(text).toContain('browser already active');
            // the stop waits for the wall: a stopped window cannot be cleared
            expect(text).toMatch(
              /no wall holds the session open|unless a wall holds/,
            );
          }
        },
      );

      then(
        'each probe stone reads a redirect within the host, and names the allowances a read needs',
        async () => {
          for (const stone of [
            '1.2.probes.aim.external.stone',
            '2.probes.emit.stone',
            '4.probes.remit.stone',
          ]) {
            const text = await fs.readFile(
              path.join(TEMPLATES_DIR, stone),
              'utf-8',
            );
            // the url check compares hosts, so `example.com` → `example.com/` or `?hl=en` reads on
            expect({
              stone,
              host: /host/.test(text),
              www: text.includes('`www.`'),
            }).toEqual({
              stone,
              host: true,
              www: true,
            });
            expect(text).not.toMatch(/is not the\s+one it was sent to/);
            expect(text).not.toMatch(/is the one it was sent to/);
            // a permission prompt stalls a probe; the stone names what to grant
            expect(text).toContain('`Edit(.play/temporary/**)`');
            expect(text).toContain('`Bash(rhx browser*)`');
            expect(text).toContain('`Bash(rhx rmsafe*)`');
            // off linux, a bare `command failed` is the platform, never a setup gap
            expect(text).toMatch(/linux\s+only/);
            // the platform is checked before any start, so a bare `command failed` has one sense
            expect(text).toContain('`uname`');
            // no display: headless from the first call, never two failed headful starts first
            expect(text).toMatch(
              /before\s+the\s+first\s+start|from\s+the\s+first\s+call/,
            );
            // a wall that survives the human's go is a gap, never a loop of asks
            expect(text).toMatch(/no\s+second\s+ask/);
          }
        },
      );

      then(
        'every skill a probe stone calls past browser and route is one the footer names, with its role',
        async () => {
          const skillsCalled = new Set<string>();
          for (const stone of [
            '1.2.probes.aim.external.stone',
            '2.probes.emit.stone',
            '4.probes.remit.stone',
          ]) {
            const text = await fs.readFile(
              path.join(TEMPLATES_DIR, stone),
              'utf-8',
            );
            for (const match of text.matchAll(/\brhx ([a-z][a-z.]*[a-z])/g))
              skillsCalled.add(match[1]!);
          }
          // browser.* is the playwright role's, route.* is this repo's driver; all else is foreign
          const skillsForeign = [...skillsCalled].filter(
            (skill) => !/^(browser|route)(\.|$)/.test(skill),
          );
          expect(skillsForeign).toEqual(['rmsafe']);
          // a clone without the mechanic role cannot delete the cookie-bearing profile
          const footer = computeFooterOutput({ wishPathRel: 'a/0.wish.md' });
          expect(footer).toContain('Bash(rhx rmsafe*)');
          expect(footer).toContain(
            'rmsafe ships with the ehmpathy mechanic role',
          );
        },
      );

      then(
        'no stone or reach brief teaches a `Write(...)` allowance, which never matches a file write',
        async () => {
          const BRIEFS_DIR = path.join(
            __dirname,
            '../../../domain.roles/researcher/briefs',
          );
          const files = [
            ...[
              '1.2.probes.aim.external.stone',
              '2.probes.emit.stone',
              '4.probes.remit.stone',
            ].map((stone) => path.join(TEMPLATES_DIR, stone)),
            path.join(BRIEFS_DIR, 'rule.always.reach-for-bhrowser.md'),
            path.join(BRIEFS_DIR, 'rule.always.reach-for-bhrowser.md.min'),
          ];
          for (const file of files) {
            const text = await fs.readFile(file, 'utf-8');
            expect({
              file: path.basename(file),
              // `Write(...)` names the form to warn against; a real grant names a path
              grants: [...text.matchAll(/`Write\((?!\.\.\.\))[^`]*`/g)].map(
                (m) => m[0],
              ),
            }).toEqual({ file: path.basename(file), grants: [] });
          }
        },
      );

      then(
        'each read stone turns a pdf into a wall row, never a quote nor an absence',
        async () => {
          for (const stone of ['2.probes.emit.stone', '4.probes.remit.stone']) {
            const text = await fs.readFile(
              path.join(TEMPLATES_DIR, stone),
              'utf-8',
            );
            expect({
              stone,
              pdf: text.includes('`unreachable, wall = pdf`'),
            }).toEqual({
              stone,
              pdf: true,
            });
          }
        },
      );

      then(
        'a start failure other than the ws endpoint halts, and that one retries before it degrades',
        async () => {
          const text = await fs.readFile(
            path.join(TEMPLATES_DIR, '2.probes.emit.stone'),
            'utf-8',
          );
          expect(text).toContain('any error other than');
          expect(text).toContain('`--refresh`');
          expect(text).toContain('$DISPLAY');
        },
      );

      then(
        'the emit stone carries the wall ladder and the absence check',
        async () => {
          const text = await fs.readFile(
            path.join(TEMPLATES_DIR, '2.probes.emit.stone'),
            'utf-8',
          );
          expect(text).toContain(
            'rule.always.escalate-bot-walls-headful-then-human',
          );
          expect(text).toContain(
            'rule.always.enumerate-before-an-absence-claim',
          );
          expect(text).toContain('rule.forbid.render-artifacts-as-facts');
          expect(text).toContain('wall report');
          expect(text).toContain('bhrowser (HEADFUL)');
        },
      );

      then(
        'the emit stone tells a probe on a box with no display how to degrade',
        async () => {
          const text = await fs.readFile(
            path.join(TEMPLATES_DIR, '2.probes.emit.stone'),
            'utf-8',
          );
          // case 5.b: headless, labelled, walls to unreachable — never a halt, never unlabelled
          expect(text).toContain('--mode HEADLESS');
          expect(text).toContain('bhrowser (HEADLESS)');
          expect(text).toContain('rule.require.headful-browser-for-web-search');
        },
      );
    });

    when('[t2] the 5.1 blueprint stone is read', () => {
      then('no filename it prescribes carries a bracket', async () => {
        const text = await fs.readFile(
          path.join(TEMPLATES_DIR, '5.1.briefs.curate.blueprint.stone'),
          'utf-8',
        );
        expect(getAllBracketedFilenames({ text })).toEqual([]);
        expect(text).toContain('kind=article');
      });

      then('each planned brief carries its reader kind from 3.3', async () => {
        const text = await fs.readFile(
          path.join(TEMPLATES_DIR, '5.1.briefs.curate.blueprint.stone'),
          'utf-8',
        );
        expect(text).toContain('reader kind');
        expect(text).toContain(
          'rule.require.classify-the-yields-document-kind',
        );
      });
    });

    when('[t3] the stones downstream of the probes are read', () => {
      const getOneStoneText = (input: { stone: string }) =>
        fs.readFile(path.join(TEMPLATES_DIR, input.stone), 'utf-8');

      then('3.1 lets only a `read` row yield a fact', async () => {
        const text = await getOneStoneText({
          stone: '3.1.probes.absorb.kernels.stone',
        });
        expect(text).toContain('only a source row with status `read`');
      });

      then('3.3 lists every unread source as a gap', async () => {
        const text = await getOneStoneText({
          stone: '3.3.probes.absorb.gaps.stone',
        });
        expect(text).toContain('unread sources');
        expect(text).toContain('unverifiable from public pages');
        expect(text).toContain('unreachable, wall = <kind>');
      });

      then(
        '4 retries through bhrowser, in sessions named for its round',
        async () => {
          const text = await getOneStoneText({ stone: '4.probes.remit.stone' });
          expect(text).toContain('`bhrowser`, headful');
          expect(text).toContain('$SESSION_PREFIX-v2-q<N>');
          expect(text).toContain(
            'rule.always.escalate-bot-walls-headful-then-human',
          );
        },
      );

      then(
        '3.2 and 5.2 carry the headline check, since a probe-era clone may not boot the brief',
        async () => {
          for (const stone of [
            '3.2.probes.absorb.clusters.stone',
            '5.2.briefs.curate.execute.stone',
          ]) {
            const text = await getOneStoneText({ stone });
            expect({
              stone,
              cites: text.includes('rule.always.settle-or-drop-the-headline'),
            }).toEqual({
              stone,
              cites: true,
            });
            expect(text).toMatch(/one\s+denominator/);
          }
        },
      );

      then(
        '5.2 names the archetype as 5.1 does, never in brackets',
        async () => {
          const text = await getOneStoneText({
            stone: '5.2.briefs.curate.execute.stone',
          });
          expect(text).toContain('`kind=article`');
          expect(getAllBracketedFilenames({ text })).toEqual([]);
        },
      );

      then('5.2 cites only `read` rows', async () => {
        const text = await getOneStoneText({
          stone: '5.2.briefs.curate.execute.stone',
        });
        expect(text).toContain('cite only source');
        expect(text).toContain('rows with status `read`');
      });
    });
  });

  given('[case2] the detectors have teeth', () => {
    when('[t0] fed the 1.2 stone as it read before bhrowser', () => {
      then('the search-api detector flags it', () => {
        const textPrior =
          'websearch to discover what additional questions to ask based on external sources:';
        expect(
          getAllLinesThatDirectSearchApis({ text: textPrior }),
        ).toHaveLength(1);
      });
    });

    when('[t1] fed a line that forbids the tools', () => {
      then('the search-api detector passes it', () => {
        const textForbid =
          'websearch/webfetch are never the reach, not even for a lead';
        expect(getAllLinesThatDirectSearchApis({ text: textForbid })).toEqual(
          [],
        );
      });
    });

    when('[t2] fed a line that directs the tool under a bare "not"', () => {
      then('the search-api detector flags it', () => {
        expect(
          getAllLinesThatDirectSearchApis({ text: 'do not skip websearch' }),
        ).toHaveLength(1);
      });
    });

    when('[t3] fed a bracketed filename', () => {
      then('the bracket detector flags it', () => {
        expect(
          getAllBracketedFilenames({
            text: 'em101.fundamentals._.[catalog].md',
          }),
        ).toEqual(['em101.fundamentals._.[catalog].md']);
      });
    });
  });
});
