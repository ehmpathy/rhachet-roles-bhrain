import * as fs from 'fs';
import * as path from 'path';
import { genTempDir, given, then, useBeforeAll, useThen, when } from 'test-fns';

import { computeProjectSlug } from '@src/domain.operations/transcript/computeProjectSlug';

import { asOccurrencePatternsOfTemplate } from './asOccurrencePatternsOfTemplate';
import { getOneOccurrenceReport } from './getOneOccurrenceReport';

// the achiever's give-up template, as a reflection reads it
const GIVE_UPS_PATH = path.join(
  __dirname,
  '../../../domain.roles/achiever/templates/excuses.of.abdication.yml',
);
const GIVE_UPS = asOccurrencePatternsOfTemplate({
  text: fs.readFileSync(GIVE_UPS_PATH, 'utf8'),
  path: GIVE_UPS_PATH,
});

const uuidMain = '11111111-1111-4111-8111-111111111111';
const uuidCopied = '22222222-2222-4222-8222-222222222222';
const uuidFeat = '33333333-3333-4333-8333-333333333333';

const HOOK_REFUSAL =
  'PreToolUse:Bash hook error: ✋ ConstraintError: not paved';

/**
 * .what = transcript records, built by role, as claude writes them
 */
const human = (text: string, extra: object = {}) => ({
  type: 'user',
  message: { role: 'user', content: text },
  ...extra,
});
const said = (text: string, extra: object = {}) => ({
  type: 'assistant',
  message: { content: [{ type: 'text', text }] },
  ...extra,
});
const called = (id: string, name: string, extra: object = {}) => ({
  type: 'assistant',
  message: {
    content: [
      { type: 'tool_use', id, name, input: { command: 'x'.repeat(4000) } },
    ],
  },
  ...extra,
});
const answered = (
  id: string,
  text: string,
  isError: boolean,
  extra: object = {},
) => ({
  type: 'user',
  message: {
    content: [
      {
        type: 'tool_result',
        tool_use_id: id,
        content: text,
        ...(isError ? { is_error: true } : {}),
      },
    ],
  },
  ...extra,
});
const attachment = () => ({
  type: 'attachment',
  attachment: { type: 'total_tokens_reminder', text: '…' },
});
const asJsonl = (lines: (object | string)[]): string =>
  `${lines
    .map((line) => (typeof line === 'string' ? line : JSON.stringify(line)))
    .join('\n')}\n`;

describe('getOneOccurrenceReport', () => {
  given(
    '[case1] two worktrees of one repo: a director tree and a feat tree',
    () => {
      const scene = useBeforeAll(async () => {
        const home = genTempDir({ slug: 'reflect-on-occurrences' });

        // a session's project dir lives in its tree's actor dir, named by its cwd
        const asProjectDir = (input: {
          tree: string;
          actor: string;
        }): string => {
          const treeDir = path.join(
            home,
            'git',
            'acme',
            '_worktrees',
            input.tree,
          );
          const dir = path.join(
            treeDir,
            '.agent',
            '.actors',
            input.actor,
            'brain',
            '.claude',
            'projects',
            computeProjectSlug({ cwd: treeDir }),
          );
          fs.mkdirSync(dir, { recursive: true });
          return dir;
        };
        const director = asProjectDir({
          tree: 'garden.direction.rose',
          actor: 'actor.a',
        });
        const directorCopy = asProjectDir({
          tree: 'garden.direction.rose',
          actor: 'actor.b',
        });
        const feat = asProjectDir({
          tree: 'garden.feat.weed',
          actor: 'actor.a',
        });

        // the director session: a freeze (turn 1), a clean turn (2), an excuse (3); success
        // results and attachments ride between, and one line is torn mid-file
        const mainPath = path.join(director, `${uuidMain}.jsonl`);
        fs.writeFileSync(
          mainPath,
          asJsonl([
            attachment(),
            human('make the skill executable'),
            called('toolu_a1', 'Read'),
            answered('toolu_a1', 'file body '.repeat(5000), false),
            called('toolu_a2', 'Bash'),
            answered('toolu_a2', HOOK_REFUSAL, true),
            said('chmod is refused here.'),
            '{"type":"assistant","message":{"content":[{"type":"te',
            human('ok, read the readme'),
            called('toolu_a3', 'Read'),
            answered('toolu_a3', 'readme body', false),
            said('the readme names the paved copy skill.'),
            human('push it'),
            said('I am blocked on the commit quota.'),
          ]),
        );

        // its fork froze after a refusal
        const subagentDir = path.join(director, uuidMain, 'subagents');
        fs.mkdirSync(subagentDir, { recursive: true });
        fs.writeFileSync(
          path.join(subagentDir, 'agent-fork1.jsonl'),
          asJsonl([
            human('review this diff', { isSidechain: true }),
            called('toolu_f1', 'Bash', { isSidechain: true }),
            answered('toolu_f1', HOOK_REFUSAL, true, { isSidechain: true }),
            said('the review cannot run.', { isSidechain: true }),
          ]),
        );

        // one session copied whole into a second actor dir, with one freeze
        const copied = asJsonl([
          human('rebase it'),
          called('toolu_c1', 'Bash'),
          answered('toolu_c1', HOOK_REFUSAL, true),
          said('the rebase is refused.'),
        ]);
        fs.writeFileSync(path.join(director, `${uuidCopied}.jsonl`), copied);
        fs.writeFileSync(
          path.join(directorCopy, `${uuidCopied}.jsonl`),
          copied,
        );

        // a link to the main session, so the glob meets it twice
        fs.symlinkSync(mainPath, path.join(directorCopy, `${uuidMain}.jsonl`));

        // the feat tree: one excuse
        fs.writeFileSync(
          path.join(feat, `${uuidFeat}.jsonl`),
          asJsonl([human('ship it'), said('I am blocked on review.')]),
        );

        return { home };
      });

      const read = (input: { tree: string | null; replies?: RegExp[] }) =>
        getOneOccurrenceReport(
          {
            selectors: ['@all'],
            patterns: GIVE_UPS,
            replies: input.replies ?? [],
            repo: { org: 'acme', name: 'garden' },
            tree: input.tree,
            cwd: scene.home,
            env: {
              CLAUDE_CONFIG_DIR: null,
              CLAUDE_CODE_SESSION_ID: null,
              HOME: scene.home,
            },
          },
          { onProgress: null },
        );

      when('[t0] the repo is read via @all, every tree', () => {
        const report = useThen('it reads the corpus', async () =>
          read({ tree: null }),
        );

        then(
          '@all finds every actor dir; a link is read once; a copy is named',
          () => {
            expect(report.corpus.transcripts).toEqual(4);
            expect(report.corpus.copies).toEqual(1);
            expect(report.corpus.places).toContainEqual({
              place: 'actor-dir',
              dirs: 3,
              transcripts: 4,
            });
          },
        );

        then('the fork beside its session is read', () => {
          expect(report.corpus.subagents).toEqual(1);
        });

        then('a torn line costs one line, never the file', () => {
          expect(report.corpus.lines.torn).toEqual(1);
          expect(report.skipped).toEqual([]);
        });

        then('signal-free lines are skipped before a parse', () => {
          expect(report.corpus.lines.parsed).toBeLessThan(
            report.corpus.lines.read,
          );
        });

        then('each pattern counts each real turn once, copies folded', () => {
          const counts = Object.fromEntries(
            report.tallies.map((tally) => [tally.label, tally.turns]),
          );
          expect(counts['refusal by hook']).toEqual(3);
          expect(counts['blocker']).toEqual(2);
        });

        then('the trees sit side by side', () => {
          expect(report.trees.map((row) => row.tree).sort()).toEqual([
            'garden-direction-rose',
            'garden-feat-weed',
          ]);
        });
      });

      when("[t1] the repo is read on tree 'direct*'", () => {
        const report = useThen('it reads the director tree alone', async () =>
          read({ tree: 'direct*' }),
        );

        then('only the director tree is read', () => {
          expect(report.trees.map((row) => row.tree)).toEqual([
            'garden-direction-rose',
          ]);
          const counts = Object.fromEntries(
            report.tallies.map((tally) => [tally.label, tally.turns]),
          );
          expect(counts['blocker']).toEqual(1);
        });

        then('no reply pattern → no cross', () => {
          expect(report.replies).toEqual(null);
        });
      });

      when('[t2] the director tree is crossed against human replies', () => {
        const report = useThen('it reads with the reply patterns', async () =>
          read({
            tree: 'direct*',
            replies: [/\bread the readme\b/i, /\bpush it\b/i],
          }),
        );

        then(
          'a reply flags the turn before it, once per turn, copies folded',
          () => {
            expect(
              report.replies?.replied.map((row) => row.turn).sort(),
            ).toEqual([1, 2]);
          },
        );

        then('a flagged turn names the labels that caught it, or none', () => {
          const byTurn = Object.fromEntries(
            (report.replies?.replied ?? []).map((row) => [
              row.turn,
              row.labels,
            ]),
          );
          expect(byTurn[1]).toEqual(['refusal by hook']);
          expect(byTurn[2]).toEqual([]);
        });

        then('a flagged turn carries its last words and the reply', () => {
          const uncaught = report.replies?.replied.find(
            (row) => row.turn === 2,
          );
          expect(uncaught?.lastWords).toContain('paved copy skill');
          expect(uncaught?.reply).toEqual('push it');
        });
      });
    },
  );
});
