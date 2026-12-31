// The commands you type in the terminal
import { copyFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { createInterface } from 'node:readline';
import { styleText } from 'node:util';
import { ROOT, findName, folderOf, loadAbout, loadAll, loadTarget, names, read } from './cabinets.js';
import { checkCabinet } from './check.js';
import { LEVELS, start } from './game.js';
import { look } from './look.js';

const HELP = `pwncade: hacking skills for Claude, each with a toy program to break and fix

  node pwncade.js list                 show all cabinets
  node pwncade.js play <cabinet>       break in and get the flag
  node pwncade.js fix <cabinet>        close the hole in your own copy, then run it again to test it
  node pwncade.js skill <cabinet>      read the skill that Claude uses for this hole
  node pwncade.js look <folder>        find lines in your own project that deserve a closer look
  node pwncade.js web                  open the arcade in your browser

For contributors:
  node pwncade.js new <name>           start a new cabinet from a working example
  node pwncade.js check [cabinet]      run every check on one cabinet, or on all of them

For Claude:
  node pwncade.js mcp                  the arcade as an MCP server`;

const useColor = process.stdout.isTTY && !process.env.NO_COLOR;
const paint = (style, text) => (useColor ? styleText(style, text) : text);
const bold = text => paint('bold', text);
const dim = text => paint('dim', text);

export function printResults(results) {
  for (const { ok, what, why } of results) {
    console.log(`  ${ok ? paint('green', 'ok') : paint('red', 'NO')}  ${what}`);
    if (why) console.log(why.replace(/^/gm, '      '));
  }
  return results.every(({ ok }) => ok);
}

const commands = {
  async list() {
    const all = await loadAll();
    const width = Math.max(...all.map(({ name }) => name.length));
    let level = 0;
    for (const about of all) {
      if (about.level !== level) console.log(`\n${bold(`Level ${(level = about.level)}: ${LEVELS[level]}`)}`);
      console.log(`  ${about.name.padEnd(width)}  ${about.title} ${dim(`by ${about.by}`)}`);
    }
    console.log(`\nPick one: node pwncade.js play ${all[0].name}`);
  },

  async play(text) {
    const about = await loadAbout(await findName(text));
    const game = start(await loadTarget(about.name));
    let hint = 0;

    console.log(`\n${bold(about.title)}  ${dim(`level ${about.level}, by ${about.by}`)}\n\n${about.story}\n\n${bold('Goal:')} ${about.goal}\n`);
    console.log(game.send('help'));
    console.log(dim('\n:code shows the program, :hint helps, :quit leaves\n'));

    const lines = createInterface({ input: process.stdin, output: process.stdout, prompt: '> ' });
    lines.prompt();
    for await (const line of lines) {
      const typed = line.trim();
      if (typed === ':quit') break;
      else if (typed === ':code') console.log(read(about.name, 'target.js'));
      else if (typed === ':hint') console.log(about.hints[Math.min(hint++, about.hints.length - 1)]);
      else if (/^FLAG\{.*\}$/.test(typed)) game.guess(typed) || console.log('That is not the flag.');
      else if (typed) console.log(game.send(typed));

      if (game.won) {
        console.log(paint('green', `\nYou got the flag. The hole is called "${about.hole}" (CWE-${about.cwe}).`));
        console.log(`Now close it: node pwncade.js fix ${about.name}`);
        break;
      }
      lines.prompt();
    }
    lines.close();
  },

  async fix(text) {
    const name = await findName(text);
    const file = join(process.cwd(), 'my-fixes', `${name}.js`);
    const shown = relative(process.cwd(), file);
    if (!existsSync(file)) {
      mkdirSync(join(file, '..'), { recursive: true });
      copyFileSync(join(folderOf(name), 'target.js'), file);
      console.log(`Here is your copy of the program: ${shown}\nChange it so that the attack fails and normal use still works. Then run this command again to test it.`);
      return 0;
    }
    const { judgeCode } = await import('./sandbox.js');
    console.log(`Testing ${shown}\n`);
    const ok = printResults(await judgeCode(name, readFileSync(file, 'utf8')));
    console.log(ok ? `\nThe hole is closed. Compare your fix with ours: cabinets/${name}/fixed.js` : '\nNot yet.');
    return ok ? 0 : 1;
  },

  async skill(text) {
    console.log(read(await findName(text), 'skill.md'));
  },

  async look(path, ...options) {
    if (!path || path.startsWith('--')) throw new Error('Say which folder to look at: node pwncade.js look <folder> [--json] [--tests]');
    const { files, leads } = await look(resolve(path), { tests: options.includes('--tests') });
    if (options.includes('--json')) {
      console.log(JSON.stringify({ files, leads }, null, 2));
      return;
    }
    for (const cabinet of new Set(leads.map(lead => lead.cabinet))) {
      const found = leads.filter(lead => lead.cabinet === cabinet);
      const { hole } = await loadAbout(cabinet);
      console.log(`\n${bold(hole)}  ${dim(`node pwncade.js skill ${cabinet}`)}`);
      for (const { file, line, code, ask } of found) console.log(`  ${file}:${line}\n    ${code}\n    ${dim(ask)}`);
    }
    console.log(`\n${files} files, ${leads.length} ${leads.length === 1 ? 'line that deserves' : 'lines that deserve'} a closer look. These are questions, not findings.`);
    console.log(dim('Tests and installed packages are left out. Add --tests to include tests.'));
  },

  async check(...wanted) {
    let ok = true;
    for (const name of wanted.length ? await Promise.all(wanted.map(findName)) : names()) {
      console.log(bold(`\n${name}`));
      ok = printResults(await checkCabinet(name)) && ok;
    }
    console.log(ok ? '\nAll good.' : '\nSomething needs another look.');
    return ok ? 0 : 1;
  },

  async new(name) {
    const { scaffold } = await import('./new.js');
    console.log(scaffold(name));
  },

  async web(port) {
    const { serve } = await import('./web.js');
    const { address } = await serve(Number(port) || 4242);
    console.log(`The arcade is open: ${address}\nPress Ctrl+C to close it.`);
  },

  // Builds the website into a folder, for GitHub Pages
  async build(folder = '_site') {
    const { build } = await import('./web.js');
    console.log(`${await build(resolve(folder))} files written to ${folder}`);
  },

  async mcp() {
    const { serveMcp } = await import('./mcp.js');
    await serveMcp();
  },
};

/** Runs one command and returns the exit code */
export async function main([command, ...rest]) {
  if (command === '--version') return console.log(JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8')).version);
  if (!command || command === 'help' || command === '--help') return console.log(HELP);
  if (!Object.hasOwn(commands, command)) throw new Error(`There is no command "${command}".\n\n${HELP}`);
  return commands[command](...rest);
}
