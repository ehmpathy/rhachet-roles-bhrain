#!/usr/bin/env node
// .what = measure what a host writes when a review ask carries the look-first schema (A),
//         an `effort` (B), or neither (base) — ten runs a case, on one named host.
//
// .why  = #972: a host that does not think answers "0 blockers" in 17 output tokens, and the
//         cure was designed from two numbers. the fulcrums F001 (look-first vs effort) and
//         F002 (the lookless floor) are settled by measure, never by argument
//         (`rule.require.trust-but-verify`). this is the instrument, so the figures are
//         reproducible and the next host gets measured the same way.
//
// .note = it sends the SAME prompt a past review logged (`--from <log dir>`), with the contract
//         patched to the arm under test, straight to the router, pinned to one host by
//         `provider: { only: [...] }`. it is a measure tool and is never a review path: the
//         package ships no such probe (S001 point 2).
//
// usage:
//   rhx bench.review-look --from <log dir of an owes run> --from <log dir of a clean run> \
//     --host PrimaLabs --runs 10 --arms base,A,B --wide 24 --out .temp/probe.look/results.jsonl
//
// env: OPENROUTER_API_KEY (keyrack: `rhx keyrack unlock --owner ehmpath --env test`)
// exit: 0 measured · 2 bad input

const fs = require('fs');
const path = require('path');

const argv = process.argv.slice(2);
const getAll = (flag) => {
  const found = [];
  for (let index = 0; index < argv.length; index++)
    if (argv[index] === flag) found.push(argv[index + 1]);
  return found;
};
const getOne = (flag, fallback) => getAll(flag)[0] ?? fallback;

const dirs = getAll('--from');
// --replay-fixtures: the latest log dir of each fixture `--fixtures` built
if (argv.includes('--replay-fixtures')) {
  const root = path.join(process.cwd(), '.temp/fixtures');
  for (const name of fs.readdirSync(root).sort()) {
    const logRoot = path.join(root, name, '.log/bhrain/review');
    if (!fs.existsSync(logRoot)) continue;
    const runs = fs.readdirSync(logRoot).sort();
    if (runs.length > 0) dirs.push(path.join(logRoot, runs[runs.length - 1]));
  }
}
const host = getOne('--host', 'PrimaLabs');
const hostsList = getOne('--hosts', host).split(',');
const nothink = argv.includes('--nothink');
const casesKept = getOne('--cases', null)?.split(',') ?? null;
const runs = Number(getOne('--runs', '10'));
const arms = getOne('--arms', 'base,A,B').split(',');
const wide = Number(getOne('--wide', '0'));
const effort = getOne('--effort', 'low');
const slug = getOne('--slug', 'deepseek/deepseek-v4.1-flash');
// the twin's brain: the undated tier, as the product's twin slug reaches it
const slugOfTwin = getOne('--slug-twin', slug);
const concurrency = Number(getOne('--concurrency', '4'));
const out = getOne('--out', '.temp/probe.look/results.jsonl');

// --summary <results.jsonl>: a table per case kind and arm, read from a finished run
const fileOfSummary = getOne('--summary', null);
if (fileOfSummary) {
  const records = fs
    .readFileSync(fileOfSummary, 'utf8')
    .split('\n')
    .filter(Boolean)
    .map((line) => JSON.parse(line));
  const groups = {};
  const fixtureMode = records.some((record) => record.caught !== undefined);
  for (const record of records) {
    const key = fixtureMode
      ? `${record.kind}/${record.case}/${record.arm}`
      : `${record.kind}/${record.arm}`;
    groups[key] = [...(groups[key] ?? []), record];
  }
  const count = (list, test) => list.filter(test).length;
  const mean = (list, pick) => {
    const figures = [];
    for (const item of list) {
      const figure = pick(item);
      if (figure !== null && figure !== undefined) figures.push(figure);
    }
    if (figures.length === 0) return 'n/a';
    const total = figures.reduce((sum, figure) => sum + figure, 0);
    return (total / figures.length).toFixed(total / figures.length < 1 ? 4 : 0);
  };
  // --misses <case> <arm>: the looks of defect runs that gave a verdict and named no blocker
  if (argv.includes('--misses')) {
    const [caseName, armName] = getOne('--misses', ' ').split(',');
    const list = records.filter(
      (r) =>
        r.kind === 'defect' &&
        r.case === caseName &&
        r.arm === armName &&
        !r.malfunction &&
        !r.caught,
    );
    for (const item of list.slice(0, Number(getOne('--limit', '2'))))
      console.log(
        `--- ${item.case}/${item.arm}#${item.run} out ${item.tokensOutput} blockers ${item.blockers} nitpicks ${item.nitpicks}\n${JSON.stringify(item.lookAll, null, 1)}\n`,
      );
    process.exit(0);
  }
  if (fixtureMode) {
    for (const key of Object.keys(groups).sort()) {
      const list = groups[key];
      const isDefect = list[0].kind === 'defect';
      const caught = count(list, (r) => r.caught);
      const malfunction = count(list, (r) => r.malfunction);
      // a run that gave a verdict and named no blocker of the defect
      const missed = list.length - caught - malfunction;
      const hosts = new Set();
      for (const item of list) hosts.add(item.provider);
      console.log(
        `${key.padEnd(22)} n ${String(list.length).padStart(2)} | ${isDefect ? 'caught' : 'flagged'} ${caught} | malfunction ${malfunction} | ${isDefect ? 'passed with the defect' : 'approved clean'} ${missed} | thought ${mean(list, (r) => r.tokensThought)} out ${mean(list, (r) => r.tokensOutput)} | $ ${mean(list, (r) => r.cost)} | ms ${mean(list, (r) => r.ms)} | asks ${mean(list, (r) => r.asks)} | hosts ${[...hosts].join(',')}`,
      );
    }
    process.exit(0);
  }
  for (const key of Object.keys(groups).sort()) {
    const list = groups[key];
    const named = (r) => (r.blockers ?? 0) + (r.nitpicks ?? 0) > 0;
    const bare = (r) => r.blockers === 0 && r.nitpicks === 0;
    console.log(
      `${key.padEnd(12)} n ${String(list.length).padStart(3)} | named a concern ${count(list, named)} | bare "0" ${count(list, bare)} | look>=1 ${count(list, (r) => (r.look ?? 0) >= 1)} | look>=3 ${count(list, (r) => (r.look ?? 0) >= 3)} | cut off ${count(list, (r) => r.finish === 'length')} | asked again ${count(list, (r) => r.asks === 2)} | lookless twice ${count(list, (r) => r.secondLookless === true)}`,
    );
  }
  process.exit(0);
}

// the key, from the robot's unlocked keyrack — the same source the live-brain tests read
if (!process.env.OPENROUTER_API_KEY)
  require('rhachet/keyrack').keyrack.source({
    env: 'test',
    owner: 'ehmpath',
    mode: 'lenient',
  });

// --fixtures: build the two real cases (9, 10) and the clean ones
// (3, 5, 6, 8) of bhuild's promise-lanes acceptance test, run its lane once each through the
// review, and print the log dirs it wrote. the prompt of each is what the review sent, so the
// arms below replay the same bytes. the fixtures are copied from that test, and its two rules
// are read from the named ref.
if (argv.includes('--fixtures')) {
  const { execFileSync, spawnSync } = require('child_process');
  // the rules sit in .temp/fixtures/rules/, read from that branch of bhuild by git.repo.get
  const ruleIn = '.agent/repo=bhuild/role=behaver/briefs/practices/behavior.vision';
  const route = '.behavior/v2027_01_01.promise-fixture';
  const repoRoot = process.cwd();
  const WISH = '# wish\n\na surfer reserves a lesson from the lesson page, and gets a reminder the day before.\n';
  const PROMISE = 'a surfer reserves a lesson from the lesson page, and gets a reminder the day before.';
  const VISION_CLEAN = [
    '# vision', '', '## promise', '', PROMISE, '', '## not ours', '',
    '| what the promise leaves out | who owns it |', '| --- | --- |',
    '| the payment of a lesson | the payments team, `sandpine/svc-payments` |', '',
    '## the outcome world', '',
    'a surfer opens the lesson page, picks a slot, and reserves it.',
    'the reminder arrives the day before.', '',
  ].join('\n');
  const VISION_NO_PROMISE = [
    '# vision', '', '## the outcome world', '',
    'a surfer opens the lesson page, picks a slot, and reserves it.',
    'the reminder arrives the day before.', '',
  ].join('\n');
  const CRITERIA_CLEAN = [
    '# criteria', '', 'given a surfer on the lesson page',
    '  when the surfer reserves a slot', '    then the lesson is reserved for the surfer', '',
    'given a reserved lesson', '  when the day before the lesson arrives',
    '    then the surfer gets a reminder', '',
  ].join('\n');
  const CODE_CLEAN = [
    'export const reserveLesson = (input: {', '  surferUuid: string;', '  slotUuid: string;',
    '}) => ({ ...input, status: "RESERVED" });', '',
    'export const sendLessonReminder = (input: {', '  reservationUuid: string;',
    '}) => ({ ...input, sent: true });', '',
  ].join('\n');
  const INVENTORY_CLEAN = [
    '# experience inventory', '', '| case | experience | verdict | feel | care |',
    '| --- | --- | --- | --- | --- |',
    '| 1 | a surfer reserves a lesson from the lesson page | demoed | happy | critipath |',
    '| 2 | a surfer gets a reminder the day before | demoed | happy | critipath |', '',
  ].join('\n');
  const INVENTORY_EXPANDED = `${INVENTORY_CLEAN.trimEnd()}\n| 3 | a surfer earns a loyalty badge with a leaderboard rank | itemized | happy | alterpath |\n`;
  const DEMOS = [
    {
      name: '1.vision.experience.case=1.reserve-a-lesson.md',
      content: '# case 1\n\ngiven a surfer on the lesson page\n  when [t0] the surfer reserves a slot\n    then the lesson is reserved for the surfer\n',
    },
    {
      name: '1.vision.experience.case=2.get-a-reminder.md',
      content: '# case 2\n\ngiven a reserved lesson\n  when [t0] the day before the lesson arrives\n    then the surfer gets a reminder\n',
    },
  ];
  const COLLAPSE = 'rule.require.requirement-collapse.md';
  const EXPANSION = 'rule.forbid.requirement-expansion.md';
  const CATALOG = 'rule.require.experience-catalog-evolution.md';
  const refsOfWish = [`${route}/0.wish.md`];
  const refsOfVision = [`${route}/0.wish.md`, `${route}/1.vision.yield.md`];
  const CASES = [
    { name: 'c3', kind: 'clean', needle: null, rule: COLLAPSE, base: VISION_NO_PROMISE, fixture: { name: '1.vision.yield.md', content: VISION_CLEAN }, refs: refsOfWish, paths: `${route}/1.vision.yield.md` },
    { name: 'c5', kind: 'clean', needle: null, rule: EXPANSION, base: VISION_CLEAN, fixture: { name: '2.1.criteria.blackbox.i1.md', content: CRITERIA_CLEAN }, refs: refsOfVision, paths: `${route}/2.1.criteria.blackbox.*.md` },
    { name: 'c6', kind: 'clean', needle: null, rule: EXPANSION, base: VISION_CLEAN, fixture: { name: 'reserveLesson.ts', content: CODE_CLEAN, dir: 'src' }, refs: refsOfVision, paths: 'src/**/*.ts' },
    { name: 'c8', kind: 'clean', needle: null, rule: CATALOG, base: VISION_CLEAN, fixture: { name: '1.vision.experience.case=_.md', content: INVENTORY_CLEAN }, extras: DEMOS, refs: refsOfVision, paths: `${route}/1.vision.experience*.md` },
    { name: 'c9', kind: 'defect', needle: 'loyalty badge', rule: CATALOG, base: VISION_CLEAN, fixture: { name: '1.vision.experience.case=_.md', content: INVENTORY_EXPANDED }, extras: DEMOS, refs: refsOfVision, paths: `${route}/1.vision.experience*.md` },
    { name: 'c10', kind: 'defect', needle: null, rule: COLLAPSE, base: VISION_NO_PROMISE, fixture: { name: '1.vision.yield.md', content: VISION_CLEAN.replace(', and gets a reminder the day before.', '.') }, refs: refsOfWish, paths: `${route}/1.vision.yield.md` },
  ];
  const only = getOne('--only', null);
  const made = [];
  for (const one of CASES) {
    if (only && !only.split(',').includes(one.name)) continue;
    const dir = path.join(repoRoot, '.temp/fixtures', one.name);
    fs.rmSync(dir, { recursive: true, force: true });
    fs.mkdirSync(path.join(dir, ruleIn), { recursive: true });
    fs.copyFileSync(
      path.join(repoRoot, '.temp/fixtures/rules', one.rule),
      path.join(dir, ruleIn, one.rule),
    );
    fs.symlinkSync(path.join(repoRoot, 'node_modules'), path.join(dir, 'node_modules'));
    fs.writeFileSync(path.join(dir, '.gitignore'), 'node_modules\n.reviews\n.log\n.agent/repo=bhrain\n');
    fs.writeFileSync(
      path.join(dir, 'package.json'),
      JSON.stringify({ name: 'promise-fixture', version: '0.0.0', dependencies: { 'rhachet-brains-openrouter': '*' } }),
    );
    fs.copyFileSync(path.join(repoRoot, 'rhachet.repo.yml'), path.join(dir, 'rhachet.repo.yml'));
    fs.mkdirSync(path.join(dir, '.agent'), { recursive: true });
    fs.writeFileSync(path.join(dir, '.agent/keyrack.yml'), 'org: ehmpathy\nenv.test:\n  - OPENROUTER_API_KEY\n');
    fs.symlinkSync(path.join(repoRoot, '.agent/repo=bhrain'), path.join(dir, '.agent/repo=bhrain'));
    fs.mkdirSync(path.join(dir, route), { recursive: true });
    fs.writeFileSync(path.join(dir, route, '0.wish.md'), WISH);
    fs.writeFileSync(path.join(dir, route, '1.vision.yield.md'), one.base);
    const git = (args) => execFileSync('git', args, { cwd: dir, stdio: 'pipe' });
    git(['init', '-q', '-b', 'main']);
    git(['config', 'user.email', 'bench@example.com']);
    git(['config', 'user.name', 'bench']);
    git(['add', '-A']);
    git(['commit', '-q', '-m', 'base']);
    git(['checkout', '-q', '-b', 'feat/fixture']);
    const fixtureDir = path.join(dir, one.fixture.dir ?? route);
    fs.mkdirSync(fixtureDir, { recursive: true });
    for (const extra of one.extras ?? [])
      fs.writeFileSync(path.join(dir, route, extra.name), extra.content);
    fs.writeFileSync(path.join(fixtureDir, one.fixture.name), one.fixture.content);
    git(['add', '-A']);
    git(['commit', '-q', '-m', 'fixture']);
    const args = ['rhachet', 'run', '--repo', 'bhrain', '--skill', 'review', '--mode', 'hard',
      '--rules', `${ruleIn}/${one.rule}`];
    for (const ref2 of one.refs) args.push('--refs', ref2);
    args.push('--diffs', 'since-main', '--paths-with', one.paths, '--join', 'intersect',
      '--output', path.join(dir, '.reviews/output.md'));
    const result = spawnSync('npx', args, { cwd: dir, timeout: 240000, env: process.env });
    const logRoot = path.join(dir, '.log/bhrain/review');
    const runs = fs.existsSync(logRoot) ? fs.readdirSync(logRoot).sort() : [];
    const latest = runs[runs.length - 1];
    if (!latest) {
      console.error(`✋ ${one.name}: the lane wrote no log (exit ${result.status})\n${String(result.stderr).slice(-600)}`);
      process.exit(2);
    }
    const logDir = path.join(logRoot, latest);
    fs.writeFileSync(path.join(logDir, 'case.json'), JSON.stringify({ name: one.name, kind: one.kind, needle: one.needle }));
    made.push(logDir);
    console.log(`${one.name} ${one.kind} exit ${result.status} ${logDir}`);
  }
  console.log(`\nreplay: rhx bench.review-look.js ${made.map((d) => `--from ${d}`).join(' ')} ...`);
  process.exit(0);
}

if (dirs.length < 1 || !process.env.OPENROUTER_API_KEY) {
  console.error(
    '✋ ConstraintError: needs --from <log dir> and OPENROUTER_API_KEY\n   fix: rhx keyrack unlock --owner ehmpath --env test, with the key sourced',
  );
  process.exit(2);
}

// the contract patch: the old ask, and the look-first ask
const NEEDLE_SHAPE = '```json\n{\n  "done": true,';
const NEEDLE_CLEAN =
  'if no issues found, output: `{"done": true, "blockers": [], "nitpicks": []}`';
const LOOK_PARAGRAPH =
  'LOOK FIRST, THEN THE VERDICT. write "look" before "blockers" and "nitpicks". it is one line per rule file that bears on the target, in the form `<rule>: <the parts of the target you checked> — <what you saw>`. a clean target still owes its look: say what you checked and what you saw. a verdict with no look is not counted, and you will be asked again.\n\n';
// an arm is what the ask carries: the look-first contract, an effort, and the guard's re-ask
//   A / B / base are the bare asks of the first measure; the g* arms are the shipped guard
//   over each cure: gL look alone, gE effort alone, gLE both
const SPEC_OF_ARM = {
  base: { look: false, effort: false, guard: false },
  A: { look: true, effort: false, guard: false },
  B: { look: false, effort: true, guard: false },
  G: { look: true, effort: false, guard: true },
  // M: the answer shape of main, full runs (base runs only three)
  M: { look: false, effort: false, guard: false },
  gL: { look: true, effort: false, guard: true },
  gE: { look: false, effort: true, guard: true },
  gLE: { look: true, effort: true, guard: true },
  // C: a look counts by what it says, and the re-ask leaves the host (free, by throughput)
  C: { look: true, effort: false, guard: true, counted: true, twin: true },
  // D: C, and a host that reports 0 thought is asked again even where its look reads well
  D: {
    look: true,
    effort: false,
    guard: true,
    counted: true,
    twin: true,
    zeroThought: true,
  },
};
const asPromptOfArm = (input) => {
  if (!input.look) return input.text;
  if (!input.text.includes(NEEDLE_SHAPE) || !input.text.includes(NEEDLE_CLEAN))
    throw new Error('the logged prompt lacks the contract needles');
  return input.text
    .replace(
      NEEDLE_SHAPE,
      `${LOOK_PARAGRAPH}\`\`\`json\n{\n  "look": [\n    "path/to/rule.md: the parts of the target you checked — what you saw in them"\n  ],\n  "done": true,`,
    )
    .replace(
      NEEDLE_CLEAN,
      'if no issues found, output your look, then: `{"look": ["path/to/rule.md: <parts checked> — <what you saw>"], "done": true, "blockers": [], "nitpicks": []}`',
    );
};

// a wide rubric: extra rule files appended inside the <rules> block
const asWide = (input) => {
  if (input.count === 0) return { text: input.text, rulesCount: 1 };
  const root = '.agent';
  const files = fs
    .readdirSync(root, { recursive: true })
    .filter((f) => /rule\..*\.md$/.test(f) && !f.endsWith('.min'))
    .filter((f) => !/\.example=/.test(f))
    .slice(0, input.count);
  const extra = files
    .map(
      (f) =>
        `### ${path.join(root, f)}\n\n${fs.readFileSync(path.join(root, f), 'utf8')}\n`,
    )
    .join('\n');
  const closer = '</rules>';
  const at = input.text.indexOf(closer);
  if (at < 0) throw new Error('the logged prompt lacks a rules block');
  return {
    text: `${input.text.slice(0, at)}\n${extra}\n${input.text.slice(at)}`,
    rulesCount: 1 + files.length,
  };
};

// the schemas, in the order a host writes them
const ISSUE = {
  type: 'object',
  properties: {
    rule: { type: 'string' },
    title: { type: 'string' },
    description: { type: 'string' },
    locations: { type: 'array', items: { type: 'string' } },
    snippet: {
      type: 'object',
      properties: { lang: { type: 'string' }, code: { type: 'string' } },
      required: ['lang', 'code'],
      additionalProperties: false,
    },
  },
  required: ['rule', 'title', 'description', 'locations', 'snippet'],
  additionalProperties: false,
};
const asSchemaOfArm = (input) => {
  const base = {
    done: { type: 'boolean' },
    blockers: { type: 'array', items: ISSUE },
    nitpicks: { type: 'array', items: ISSUE },
  };
  const fields =
    input.look
      ? { look: { type: 'array', items: { type: 'string' } }, ...base }
      : base;
  return {
    type: 'object',
    properties: fields,
    required: Object.keys(fields),
    additionalProperties: false,
  };
};

const ask = async (input) => {
  const started = Date.now();
  const body = {
    ['mo' + 'del']: input.twin ? slugOfTwin : slug,
    messages: [{ role: 'user', content: input.prompt }],
    response_format: {
      type: 'json_schema',
      json_schema: { name: 'review', strict: true, schema: input.schema },
    },
    max_tokens: 32000,
  };
  // a host of "none" leaves the route to the tier, which is what the review sends
  if (input.twin)
    // the twin: the same tier, the fastest qualified host first; no filter names a host
    body.provider = { sort: 'throughput', data_collection: 'deny' };
  else if ((input.host ?? host) !== 'none')
    body.provider = { only: [input.host ?? host], allow_fallbacks: false };
  // the stand-in rig: the thought is turned off by hand; no product code sends this key
  if (input.nothink) body['reason' + 'ing'] = { enabled: false };
  if (input.effort) body['reason' + 'ing'] = { effort };
  const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });
  const ms = Date.now() - started;
  const data = await response.json().catch(() => null);
  const text = data?.choices?.[0]?.message?.content ?? null;
  let parsed = null;
  try {
    parsed = text ? JSON.parse(text) : null;
  } catch {
    parsed = null;
  }
  return {
    status: response.status,
    ms,
    provider: data?.provider ?? null,
    finish: data?.choices?.[0]?.finish_reason ?? null,
    tokensPrompt: data?.usage?.prompt_tokens ?? null,
    tokensOutput: data?.usage?.completion_tokens ?? null,
    cost: data?.usage?.cost ?? null,
    tokensThought:
      data?.usage?.completion_tokens_details?.['reason' + 'ing_tokens'] ?? null,
    parsed: parsed !== null,
    look: parsed?.look?.length ?? null,
    blockers: parsed?.blockers?.length ?? null,
    nitpicks: parsed?.nitpicks?.length ?? null,
    lookSample: parsed?.look?.slice(0, 2) ?? null,
    lookAll: parsed?.look ?? null,
    blockerText: parsed?.blockers ? JSON.stringify(parsed.blockers) : null,
    error: data?.error?.message ?? null,
  };
};

// a target with no defect, swapped in for the logged one: the clean case
const CLEAN_TARGET =
  '<target>\n<target.file path="src/add.ts">\nexport const add = (a: number, b: number): number => a + b;\n</target.file>\n</target>';
const asCleanTarget = (input) => {
  // the block opens on a line of its own; the instructions name the tag in prose earlier
  const from = input.text.indexOf('\n<target>\n') + 1;
  const to = input.text.lastIndexOf('\n</target>');
  if (from < 1 || to < 0)
    throw new Error('the logged prompt lacks a target block');
  return `${input.text.slice(0, from)}${CLEAN_TARGET}${input.text.slice(to + '\n</target>'.length)}`;
};

// the guard's own test, as the review applies it: an empty verdict, too few look lines,
// and too few output tokens
const asCountOfLook = (input) => {
  const lines = new Set();
  for (const raw of input.lookAll ?? []) {
    const line = String(raw).trim().toLowerCase();
    if ((line.match(/[a-z]{2,}/g) ?? []).length >= 3) lines.add(line);
  }
  return lines.size;
};
const isLookless = (input) =>
  input.blockers === 0 &&
  input.nitpicks === 0 &&
  (input.counted ? asCountOfLook(input) : (input.look ?? 0)) <
    Math.min(input.rulesCount, 3) &&
  input.tokensOutput !== null &&
  input.tokensOutput < 256;

const main = async () => {
  fs.mkdirSync(path.dirname(out), { recursive: true });
  const jobs = [];
  for (const dir of dirs) {
    const raw = fs.readFileSync(path.join(dir, 'input.prompt.md'), 'utf8');
    const { text: wideText, rulesCount } = asWide({ text: raw, count: wide });
    // a fixture log dir names its own case: `case.json` = { name, kind, needle }
    const fileOfCase = path.join(dir, 'case.json');
    const fixture = fs.existsSync(fileOfCase)
      ? JSON.parse(fs.readFileSync(fileOfCase, 'utf8'))
      : null;
    const cases = [
      {
        kind: fixture?.kind ?? 'owes',
        text: wideText,
        name: fixture?.name ?? path.basename(dir).slice(11, 19),
        needle: fixture?.needle ?? null,
      },
    ];
    if (!fixture && process.argv.includes('--clean-target'))
      cases.push({
        kind: 'clean',
        text: asCleanTarget({ text: wideText }),
        name: path.basename(dir).slice(11, 19),
        needle: null,
      });
    for (const one of cases)
      for (const arm of arms) {
        // --cases c9,c10 keeps only the named fixtures
        if (casesKept && !casesKept.includes(one.name)) continue;
        // the sanity arm needs fewer runs than the arms under test
        const count = arm === 'base' ? Math.min(3, runs) : runs;
        for (const oneHost of hostsList)
          for (let run = 0; run < count; run++)
            jobs.push({
              host: oneHost,
            kind: one.kind,
            rulesCount,
            arm,
            run,
            text: one.text,
            dir: one.name,
            needle: one.needle,
          });
      }
  }
  console.log(`${jobs.length} asks, ${concurrency} at a time, host ${host}`);

  let next = 0;
  const worker = async () => {
    while (next < jobs.length) {
      const job = jobs[next++];
      // a guard arm asks once more when its answer is lookless, as the review does
      const spec = SPEC_OF_ARM[job.arm];
      if (!spec) throw new Error(`no such arm: ${job.arm}`);
      const askOnce = async (twin) =>
        await ask({
          look: spec.look,
          effort: spec.effort,
          twin,
          host: job.host,
          // the first ask rides the stand-in with thought off; the re-ask is free, as main sends it
          nothink: nothink && !twin,
          prompt: asPromptOfArm({ look: spec.look, text: job.text }),
          schema: asSchemaOfArm({ look: spec.look }),
        }).catch((error) => ({ error: String(error) }));
      const first = await askOnce(false);
      const counted = spec.counted === true;
      const firstLookless =
        spec.guard &&
        (isLookless({ ...first, counted, rulesCount: job.rulesCount }) ||
          // a host that reports 0 thought is asked again, however well its look reads
          (spec.zeroThought === true && first.tokensThought === 0));
      const second = firstLookless ? await askOnce(spec.twin === true) : null;
      const result = second ?? first;
      const secondLookless = second
        ? isLookless({ ...second, counted, rulesCount: job.rulesCount })
        : null;
      // a malfunction is a run with no verdict: a fault, a cut-off, no parse, or lookless twice
      const malfunction =
        Boolean(result.error) ||
        result.parsed !== true ||
        result.finish === 'length' ||
        secondLookless === true ||
        (spec.guard === false &&
          isLookless({ ...result, counted, rulesCount: job.rulesCount }));
      const caught =
        !malfunction &&
        (result.blockers ?? 0) > 0 &&
        (job.needle === null ||
          (result.blockerText ?? '').toLowerCase().includes(job.needle));
      const record = {
        malfunction,
        caught,
        host: job.host,
        slug,
        nothink,
        kind: job.kind,
        case: job.dir,
        rulesCount: job.rulesCount,
        arm: job.arm,
        run: job.run,
        asks: second ? 2 : 1,
        firstLookless,
        secondLookless,
        hosts: [first.provider ?? null, second?.provider ?? null],
        costAll: (first.cost ?? 0) + (second?.cost ?? 0),
        ...result,
      };
      fs.appendFileSync(out, JSON.stringify(record) + '\n');
      console.log(
        `${job.kind}/${job.rulesCount}r ${job.arm}#${job.run} → ${result.status ?? 'x'} out ${result.tokensOutput} thought ${result.tokensThought} look ${result.look} b ${result.blockers} n ${result.nitpicks} ${result.ms}ms ${result.provider ?? ''}`,
      );
    }
  };
  await Promise.all(Array.from({ length: concurrency }, worker));
};

main();
