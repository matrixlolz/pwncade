import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import { fileURLToPath } from 'node:url';

// Works in a copy, because "new" and "fix" write files
const copy = mkdtempSync(join(tmpdir(), 'pwncade-cli-'));
after(() => rmSync(copy, { recursive: true }));
const root = fileURLToPath(new URL('..', import.meta.url));
for (const part of ['pwncade.js', 'package.json', 'src', 'lib', 'cabinets']) cpSync(join(root, part), join(copy, part), { recursive: true });

function run(args, input = '') {
  const { stdout, stderr, status } = spawnSync(process.execPath, ['pwncade.js', ...args], { cwd: copy, input, encoding: 'utf8' });
  return { text: stdout + stderr, status };
}

test('list, help and mistakes', () => {
  assert.match(run(['list']).text, /Level 1: warm-up[^]*trusting-cookies +The Cookie Jar/);
  assert.match(run([]).text, /node pwncade\.js play/);
  assert.equal(run(['dance']).status, 1);
  assert.equal(run(['toString']).status, 1);
  assert.match(run(['play', 'nothing-like-this']).text, /There is no cabinet called/);
});

test('play until the flag', () => {
  const { text } = run(['play', 'race'], `:hint\nFLAG{wrong}\n${'insert WELCOME\n'.repeat(10)}wait\nprize\n`);
  assert.match(text, /When exactly was it marked/);
  assert.match(text, /That is not the flag/);
  assert.match(text, /You got the flag\. The hole is called "Race condition"/);
});

test('fix: first a copy, then a verdict', () => {
  assert.match(run(['fix', 'sql-injection']).text, /Here is your copy/);
  assert.equal(run(['fix', 'sql-injection']).status, 1);
  writeFileSync(join(copy, 'my-fixes', 'sql-injection.js'), readFileSync(join(copy, 'cabinets', 'sql-injection', 'fixed.js')));
  const { text, status } = run(['fix', 'sql-injection']);
  assert.match(text, /The hole is closed/);
  assert.equal(status, 0);
});

test('a new cabinet can be played from the start, and the checks say what is left to do', () => {
  assert.match(run(['new', 'open-redirect']).text, /cabinets\/open-redirect/);
  assert.match(run(['new', 'open-redirect']).text, /already exists/);
  assert.match(run(['new', '../oops']).text, /small letters/);
  assert.match(run(['play', 'open-redirect'], 'open TIN\n').text, /You got the flag/);

  const file = name => join(copy, 'cabinets', 'open-redirect', name);
  const change = (name, from, to) => {
    const before = readFileSync(file(name), 'utf8');
    assert.ok(before.includes(from), `${name} has "${from}"`);
    writeFileSync(file(name), before.replace(from, () => to));
  };
  const first = run(['check', 'open-redirect']);
  assert.equal(first.status, 1);
  for (const name of ['about.js', 'target.js', 'fixed.js', 'proof.js', 'signs.js', 'skill.md']) assert.match(first.text, new RegExp(`${name} is still the example`));
  assert.match(first.text, /Put your own GitHub name into by/);
  assert.equal(first.text.match(/ NO /g).length, 2, first.text);

  change('about.js', 'your-github-name', 'somebody');
  change('target.js', 'on the shelf', 'on the table');
  change('fixed.js', 'on the shelf', 'on the table');
  change('proof.js', 'open door', 'open window');
  change('proof.js', 'no door', 'no window');
  change('signs.js', 'one language', 'a language');
  change('skill.md', 'three or four', 'a few');
  const checked = run(['check', 'open-redirect']);
  assert.equal(checked.status, 0, checked.text);

  change('about.js', '`A small nudge.`', "'It doesn't open.'");
  const broken = run(['list']);
  assert.match(broken.text, /cabinets\/open-redirect\/about\.js does not load: .*\(line \d+\)/);
  assert.match(broken.text, /It doesn't open/);
  change('about.js', "'It doesn't open.'", '`It opens.`');
  writeFileSync(file('fixed.js'), readFileSync(file('target.js')));
  assert.match(run(['check', 'open-redirect']).text, /NO {2}fixed\.js: Blocks the attack/);
  writeFileSync(file('target.js'), `process.exit(0);\n${readFileSync(file('target.js'), 'utf8')}`);
  assert.match(run(['check', 'open-redirect']).text, /target\.js: Line 1: a cabinet may not use process/);
  rmSync(file('skill.md'));
  assert.match(run(['check', 'open-redirect']).text, /skill\.md is missing/);
});
