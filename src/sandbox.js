// Tests a player's own fix in a separate Node.js process. That process gets no settings or keys from yours. It can read
// nothing but this project, cannot write files or start programs, and is stopped after ten seconds.
import { spawn } from 'node:child_process';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { ROOT, folderOf } from './cabinets.js';
import { brokenRules } from './rules.js';

const allows = flag => process.allowedNodeEnvironmentFlags.has(flag);
const PERMISSION = ['--permission', '--experimental-permission'].find(allows);

/** Returns the same list of { ok, what, why } as judgeFix, for code that is only text so far */
export async function judgeCode(name, code, seconds = 10) {
  const refuse = why => [{ ok: false, what: 'The code runs', why }];

  const problems = brokenRules(code);
  if (problems.length) return refuse(problems.join('\n'));
  if (!PERMISSION) return refuse('This needs Node.js 20 or newer');

  // The child gets the code as text, so its imports need full addresses
  const lib = pathToFileURL(join(ROOT, 'lib/')).href;
  const input = code.replace(/(\bfrom\s*['"])\.\.\/\.\.\/lib\//g, `$1${lib}`);

  const readable = [join(ROOT, 'src', '*'), join(ROOT, 'lib', '*'), join(folderOf(name), '*'), join(ROOT, 'package.json')];
  const child = spawn(
    process.execPath,
    [
      PERMISSION,
      ...readable.map(path => `--allow-fs-read=${path}`),
      '--max-old-space-size=128',
      join(ROOT, 'src', 'sandbox-child.js'),
      pathToFileURL(join(folderOf(name), 'proof.js')).href,
    ],
    { env: {}, stdio: ['pipe', 'pipe', 'ignore'] },
  );
  child.stdin.on('error', () => {}); // The child may be gone before it has read everything
  child.stdin.end(input);

  let output = '';
  child.stdout.on('data', data => (output += data));
  const timer = setTimeout(() => child.kill('SIGKILL'), seconds * 1000);
  const signal = await new Promise(resolve => child.on('close', (code, signal) => resolve(signal)));
  clearTimeout(timer);

  if (signal === 'SIGKILL') return refuse(`It took longer than ${seconds} seconds. Is there an endless loop?`);
  try {
    return JSON.parse(output);
  } catch {
    return refuse('It stopped without an answer');
  }
}
