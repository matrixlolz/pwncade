// Looks through a project for lines that deserve a closer look. It only reads. It never runs anything it finds.
import { lstatSync, readdirSync, readFileSync } from 'node:fs';
import { basename, extname, join, relative } from 'node:path';
import { loadSigns, names } from './cabinets.js';

/** Which file endings belong to which language */
export const LANGUAGES = {
  'C#': ['.cs'],
  Go: ['.go'],
  Java: ['.java', '.kt'],
  JavaScript: ['.js', '.mjs', '.cjs', '.jsx', '.ts', '.mts', '.cts', '.tsx', '.vue', '.svelte'],
  PHP: ['.php'],
  Python: ['.py'],
  Ruby: ['.rb', '.erb', '.rake'],
  Rust: ['.rs'],
};
const languageOf = Object.fromEntries(Object.entries(LANGUAGES).flatMap(([name, ends]) => ends.map(end => [end, name])));

const SKIPPED_FOLDERS = new Set(['node_modules', 'vendor', 'dist', 'build', 'out', 'coverage', 'venv', '__pycache__', 'site-packages', 'target']);
const TESTS = /(?:^|[/\\])(?:tests?|__tests__|specs?|fixtures)(?:[/\\]|$)|[._-](?:test|spec)\.\w+$|(?:^|[/\\])test_\w+\.py$/i;
const MOST_BYTES = 500_000;
const LONGEST_LINE = 1000;
/** Code that was squeezed together by a build tool. Nobody edits it, and its short names fool the signs. */
const isSqueezed = text => text.length / text.split('\n').length > 200;

function* filesIn(path, tests, top = path) {
  const info = lstatSync(path, { throwIfNoEntry: false });
  if (!info || info.isSymbolicLink()) return;
  if (path !== top) {
    if (info.isDirectory() && (SKIPPED_FOLDERS.has(basename(path)) || basename(path).startsWith('.'))) return;
    if (!tests && TESTS.test(relative(top, path))) return;
  }
  if (info.isDirectory()) {
    let entries = [];
    try {
      entries = readdirSync(path).sort();
    } catch {
      // A folder we may not open. Go on with the rest.
    }
    for (const entry of entries) yield* filesIn(join(path, entry), tests, top);
  } else if (info.isFile() && info.size <= MOST_BYTES && languageOf[extname(path)] && !/\.min\.\w+$/.test(path)) {
    yield path;
  }
}

/** Finds the signs in one text. `signs` is a list of { cabinet, find, ask, in }. */
export function lookAt(text, language, signs) {
  const mine = signs.filter(sign => sign.in === language);
  return text.split('\n').flatMap((line, i) => {
    if (line.length > LONGEST_LINE) return [];
    const seen = new Set();
    return mine.flatMap(({ cabinet, find, ask }) => {
      if (seen.has(cabinet) || !find.test(line)) return [];
      seen.add(cabinet);
      return [{ cabinet, line: i + 1, code: line.trim().slice(0, 160), ask }];
    });
  });
}

/** Looks through a file or folder. Returns { files, leads }, where each lead has a cabinet, file, line, code and ask. */
export async function look(path, { tests = false } = {}) {
  if (!lstatSync(path, { throwIfNoEntry: false })) throw new Error(`There is no file or folder called ${path}`);
  const signs = (
    await Promise.all(names().map(async cabinet => (await loadSigns(cabinet)).map(sign => ({ ...sign, cabinet }))))
  ).flat();

  // Somebody who asks for a folder of tests wants to see the tests
  const withTests = tests || TESTS.test(basename(path));
  const leads = [];
  let files = 0;
  for (const file of filesIn(path, withTests)) {
    const text = readFileSync(file, 'utf8');
    if (isSqueezed(text)) continue;
    files++;
    const found = lookAt(text, languageOf[extname(file)], signs);
    leads.push(...found.map(lead => ({ ...lead, file: relative(path, file) || basename(file) })));
  }
  return { files, leads };
}
