#!/usr/bin/env node
/**
 * .what = price each learner hook: wall ms and cpu ms per run, mean over N runs
 * .why = rule.require.price-every-guard — a pr that adds a hook carries its measured price
 *
 * usage: rhx price.learner-hooks [--runs 20]
 *
 * .note = each hook runs as claude runs it: the real shim, a json payload on stdin, in a temp
 *         git repo that links this package's built dist through node_modules. cpu is the
 *         children's user + sys from bash `times`, so it counts node too where node starts.
 *         wall time is inflated on a saturated box; read /proc/pressure/cpu beside it
 */
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

// --runs N, from any position: rhx puts args of its own ahead of the skill's
const RUNS_FLAG_AT = process.argv.indexOf('--runs');
const RUNS = RUNS_FLAG_AT === -1 ? 20 : Number(process.argv[RUNS_FLAG_AT + 1]);
if (!Number.isInteger(RUNS) || RUNS < 1) {
  console.error(`✋ ConstraintError: price.learner-hooks: --runs must be a positive integer`);
  console.error('   └─ fix: rhx price.learner-hooks --runs 20');
  process.exit(2);
}
const REPO_ROOT = path.join(__dirname, '..', '..', '..', '..');
const SKILLS = path.join(REPO_ROOT, 'src/domain.roles/learner/skills');
const WALK_ON = '.agent/.cache/repo=bhrain/role=learner/skill=learn.via.walk/.on';

const PAYLOAD_STOP = JSON.stringify({ hook_event_name: 'Stop', session_id: 'price-1' });
const PAYLOAD_TALK = JSON.stringify({ hook_event_name: 'UserPromptSubmit', session_id: 'price-1', prompt: 'tick' });

// temp git repo, linked to this build
const genRepo = () => {
  const repo = fs.mkdtempSync(path.join(os.tmpdir(), 'price-learner-hooks-'));
  spawnSync('git', ['init', '-q'], { cwd: repo });
  fs.mkdirSync(path.join(repo, 'node_modules'));
  fs.symlinkSync(REPO_ROOT, path.join(repo, 'node_modules', 'rhachet-roles-bhrain'));
  return repo;
};

// seconds from a bash `times` field, e.g. 0m1.234s
const asSeconds = (field) => {
  const match = /^(\d+)m([\d.]+)s$/.exec(field);
  return match ? Number(match[1]) * 60 + Number(match[2]) : NaN;
};

// run one hook (or a calibration cmd) RUNS times; return mean wall + cpu ms per run
const getPrice = ({ repo, shim, when, payload, cmd }) => {
  const once = cmd ?? `bash "${path.join(SKILLS, shim)}" --when ${when} <<< '${payload}'`;
  const loop = [
    `for ((i=0; i<${RUNS}; i++)); do`,
    `  ${once} > /dev/null 2>&1 || true`,
    'done',
    'times',
  ].join('\n');
  const begin = process.hrtime.bigint();
  const result = spawnSync('bash', ['-c', loop], { cwd: repo, encoding: 'utf-8' });
  const wallMs = Number(process.hrtime.bigint() - begin) / 1e6 / RUNS;
  const children = result.stdout.trim().split('\n')[1].split(/\s+/);
  const cpuMs = ((asSeconds(children[0]) + asSeconds(children[1])) * 1000) / RUNS;
  return { wallMs, cpuMs };
};

// calibration rows first: what the box charges for a bare bash, a git rev-parse, a bare node.
// a hook row reads against these, so a saturated box is not billed to the hook
const repo = genRepo();
const rows = [
  { hook: 'calibration', state: 'bash, no-op', cmd: "bash -c 'true'" },
  { hook: 'calibration', state: 'bash + git rev-parse', cmd: "bash -c 'git rev-parse --show-toplevel'" },
  { hook: 'calibration', state: 'node, empty', cmd: "node -e '0'" },
].map((row) => ({ ...row, ...getPrice({ repo, ...row }) }));

// the walk-off rows, then the walk-on rows in the same repo once the marker is set
rows.push(...[
  { hook: 'reflect · Stop', state: 'no reflection open', shim: 'learn.via.reflect.sh', when: 'hook.onStop', payload: PAYLOAD_STOP },
  { hook: 'walk · Stop', state: 'walk off (as shipped)', shim: 'learn.via.walk.sh', when: 'hook.onStop', payload: PAYLOAD_STOP },
  { hook: 'walk · UserPromptSubmit', state: 'walk off (as shipped)', shim: 'learn.via.walk.sh', when: 'hook.onTalk', payload: PAYLOAD_TALK },
].map((row) => ({ ...row, ...getPrice({ repo, ...row }) })));

fs.mkdirSync(path.dirname(path.join(repo, WALK_ON)), { recursive: true });
fs.writeFileSync(path.join(repo, WALK_ON), '');
rows.push(
  ...[
    { hook: 'walk · Stop', state: 'walk on, none due', shim: 'learn.via.walk.sh', when: 'hook.onStop', payload: PAYLOAD_STOP },
    { hook: 'walk · UserPromptSubmit', state: 'walk on', shim: 'learn.via.walk.sh', when: 'hook.onTalk', payload: PAYLOAD_TALK },
  ].map((row) => ({ ...row, ...getPrice({ repo, ...row }) })),
);

// render, with the cpu pressure the wall figures were taken under
const pressure = fs.readFileSync('/proc/pressure/cpu', 'utf-8').split('\n')[0];
console.log(`runs per row = ${RUNS} · cpu pressure: ${pressure}`);
console.log('| hook | state | wall ms / run | cpu ms / run |');
console.log('|---|---|---|---|');
for (const row of rows) {
  console.log(`| ${row.hook} | ${row.state} | ${row.wallMs.toFixed(1)} | ${row.cpuMs.toFixed(1)} |`);
}
fs.rmSync(repo, { recursive: true, force: true });
