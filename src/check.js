// The checks for contributors: is this cabinet complete, is its hole real, and does its fix hold?
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { FILES, folderOf, loadAbout, loadFixed, loadProof, loadSigns, loadTarget, read } from './cabinets.js';
import { LEVELS } from './game.js';
import { judgeFix, judgeTarget } from './judge.js';
import { LANGUAGES } from './look.js';
import { EXAMPLE } from './new.js';
import { brokenRules } from './rules.js';

export const HEADINGS = ['Where to look', 'Be sure', 'False alarms', 'Fix it', 'Test the fix'];

/** Returns a list of { ok, what, why } for one cabinet */
export async function checkCabinet(name) {
  const results = [];
  const report = (what, problems) => {
    const list = [problems].flat().filter(Boolean);
    results.push({ ok: !list.length, what, why: list.join('\n') || undefined });
    return !list.length;
  };

  const complete = report('All files are there', [
    !/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(name) && 'Name the folder in small letters with dashes, such as sql-injection',
    ...FILES.filter(file => !existsSync(join(folderOf(name), file))).map(file => `${file} is missing`),
  ]);
  if (!complete) return results;

  report(
    'Nothing is left of the example',
    FILES.filter(file => read(name, file).trim() === EXAMPLE[file].trim()).map(file => `${file} is still the example. Make it yours`),
  );

  // Read the code before running it
  const allowed = report(
    'The code follows the house rules',
    FILES.filter(file => file.endsWith('.js')).flatMap(file => brokenRules(read(name, file)).map(problem => `${file}: ${problem}`)),
  );
  if (!allowed) return results;

  try {
    const about = await loadAbout(name);
    report('about.js is complete', aboutProblems(about));
    const proof = await loadProof(name);
    const shaped = report('proof.js has normal use and at least one attack', [
      !(Array.isArray(proof.normal) && proof.normal.length >= 2) && 'Export a list called normal with at least two entries of [what to type, what must be in the answer]',
      proof.closed !== undefined && !Array.isArray(proof.closed) && 'closed has to be a list like normal',
      !(proof.attacks && Object.values(proof.attacks).length) && "Export an object called attacks, such as { 'Name of the trick': send => { send('...'); } }",
    ]);
    if (shaped) {
      const label = file => result => ({ ...result, what: `${file}: ${result.what}` });
      results.push(...judgeTarget(await loadTarget(name), proof).map(label('target.js')));
      results.push(...judgeFix(await loadFixed(name), proof).map(label('fixed.js')));
    }
    report('signs.js finds its examples and nothing else', signProblems(await loadSigns(name)));
  } catch (error) {
    report('The files load', error.message);
  }
  report('skill.md has all its parts', skillProblems(read(name, 'skill.md')));
  return results;
}

function aboutProblems(about) {
  const text = (key, most) => {
    if (typeof about[key] !== 'string' || !about[key].trim()) return `${key} is missing`;
    if (about[key].length > most) return `${key} is longer than ${most} characters`;
  };
  return [
    text('title', 30),
    text('hole', 40),
    text('story', 400),
    text('goal', 120),
    text('when', 140),
    !Number.isInteger(about.cwe) && 'cwe has to be a number from https://cwe.mitre.org, such as 89',
    !LEVELS[about.level] && `level has to be 1 (${LEVELS[1]}), 2 (${LEVELS[2]}), 3 (${LEVELS[3]}) or 4 (${LEVELS[4]})`,
    !/^[a-z\d](?:-?[a-z\d]){0,38}$/i.test(about.by ?? '') && 'by has to be your GitHub name, without @',
    about.by === 'your-github-name' && 'Put your own GitHub name into by',
    !(Array.isArray(about.hints) && about.hints.length === 3 && about.hints.every(hint => typeof hint === 'string' && hint)) &&
      'hints needs three texts: a nudge, a bigger one, and nearly the answer',
  ];
}

/** Lines that make a careless regular expression run for a very long time */
const SLOW_LINES = ['a', ' ', '(', '"', "'", '`', '=', '.', 'a.', 'a(', '"+', 'a b ', 'select from ', 'req.', 'key'].map(part =>
  part.repeat(Math.ceil(1000 / part.length)),
);

export function signProblems(signs) {
  if (!Array.isArray(signs) || !signs.length) return ['Export a list with at least one sign'];
  return signs.flatMap((sign, i) => {
    const say = text => `Sign ${i + 1}: ${text}`;
    if (!LANGUAGES[sign.in]) return [say(`in has to be one of ${Object.keys(LANGUAGES).join(', ')}`)];
    if (!(sign.find instanceof RegExp) || /[gy]/.test(sign.find.flags)) return [say('find has to be a regular expression without the flags g and y')];
    if (typeof sign.ask !== 'string' || !sign.ask.includes('?')) return [say('ask has to be a question that helps to tell a real hole from a false alarm')];
    if (!sign.yes?.length || !sign.no?.length) return [say('yes and no need at least one line of code each')];
    const slow = SLOW_LINES.find(line => {
      const start = performance.now();
      sign.find.test(line);
      return performance.now() - start > 100;
    });
    return [
      ...sign.yes.filter(line => !sign.find.test(line)).map(line => say(`should find, but does not: ${line}`)),
      ...sign.no.filter(line => sign.find.test(line)).map(line => say(`should not find, but does: ${line}`)),
      ...(slow ? [say(`is very slow on a line like ${slow.slice(0, 20)}...`)] : []),
    ];
  });
}

function skillProblems(skill) {
  return [
    !/^# \S/.test(skill) && 'Start with the name of the hole as a heading: # SQL injection',
    ...HEADINGS.filter(heading => !new RegExp(`^## ${heading}\\s*$`, 'im').test(skill)).map(heading => `The part "## ${heading}" is missing`),
    skill.length > 6000 && 'It is longer than 6000 characters. Claude reads all of it, so keep what helps to decide',
    !/\]\(https:\/\/cwe\.mitre\.org\/data\/definitions\/\d+\.html\)/.test(skill) && 'Link the CWE page at the end',
  ];
}
