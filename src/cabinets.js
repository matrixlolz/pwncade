// Finds and loads the cabinets on disk. Node.js only.
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const ROOT = fileURLToPath(new URL('..', import.meta.url));
export const folderOf = name => join(ROOT, 'cabinets', name);
export const FILES = ['about.js', 'target.js', 'fixed.js', 'proof.js', 'signs.js', 'skill.md'];

/** The names of all cabinets, in alphabetical order */
export const names = () =>
  readdirSync(join(ROOT, 'cabinets'), { withFileTypes: true })
    .filter(entry => entry.isDirectory() && !entry.name.startsWith('.'))
    .map(entry => entry.name)
    .sort();

/** The text of one file of a cabinet */
export const read = (name, file) => readFileSync(join(folderOf(name), file), 'utf8');

/** Turns what a person typed into the name of a cabinet. The title works too, and so does a part that fits only one. */
export async function findName(text = '') {
  const wanted = String(text).trim().toLowerCase();
  const all = names();
  if (all.includes(wanted)) return wanted;
  let close = all.filter(name => wanted && name.includes(wanted));
  if (!close.length && wanted) close = (await loadAll()).filter(({ title }) => title.toLowerCase().includes(wanted)).map(({ name }) => name);
  if (close.length === 1) return close[0];
  throw new Error(
    close.length ? `"${text}" could be: ${close.join(', ')}` : `There is no cabinet called "${text}". Known: ${all.join(', ')}`,
  );
}

const load = async (name, file) => {
  const path = join(folderOf(name), file);
  if (!existsSync(path)) throw new Error(`cabinets/${name}/${file} is missing`);
  try {
    return await import(pathToFileURL(path).href);
  } catch (error) {
    throw new Error(`cabinets/${name}/${file} does not load: ${error.message}${placeOf(path)}`);
  }
};

/** Node.js does not say in which line a file has a mistake when it is imported, but its own syntax check does */
function placeOf(path) {
  const { stderr = '' } = spawnSync(process.execPath, ['--check', path], { encoding: 'utf8' });
  const [, line, code] = stderr.replaceAll('\r', '').match(/:(\d+)\n([^]*?\n[^]*?)\n/) ?? []; // Windows ends lines with \r\n
  return line ? ` (line ${line})\n${code}` : '';
}

export const loadAbout = async name => ({ name, ...(await load(name, 'about.js')).default });
export const loadTarget = async name => (await load(name, 'target.js')).default;
export const loadFixed = async name => (await load(name, 'fixed.js')).default;
export const loadProof = name => load(name, 'proof.js');
export const loadSigns = async name => (await load(name, 'signs.js')).default;

/** Everything in about.js for every cabinet, the easy ones first */
export async function loadAll() {
  const all = await Promise.all(names().map(loadAbout));
  return all.sort((a, b) => a.level - b.level || a.title.localeCompare(b.title));
}
