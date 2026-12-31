// The arcade as an MCP server, so that Claude can play. It talks JSON-RPC over stdin and stdout, one message per line.
// Specification: https://modelcontextprotocol.io
import { createInterface } from 'node:readline';
import { readFileSync } from 'node:fs';
import { isAbsolute, join, relative, resolve } from 'node:path';
import { ROOT, findName, loadAbout, loadAll, loadTarget, read } from './cabinets.js';
import { LEVELS, start } from './game.js';
import { look } from './look.js';
import { judgeCode } from './sandbox.js';

const PROTOCOLS = ['2025-11-25', '2025-06-18', '2025-03-26', '2024-11-05'];
const MOST_LINES = 200;
const MOST_LEADS = 150;

const text = description => ({ type: 'string', description });
const cabinet = text('The name of a cabinet, such as sql-injection');

/** One player: the game that is running and what has been achieved so far */
export function createPlayer(projectFolder = process.env.CLAUDE_PROJECT_DIR) {
  let game;
  let playing;
  const scores = new Map();
  const score = name => {
    if (!scores.has(name)) scores.set(name, { broken: false, fixed: false, hints: 0 });
    return scores.get(name);
  };
  const running = () => {
    if (!game) throw new Error('No cabinet is running. Start one with play.');
    return game;
  };

  const TOOLS = {
    list_cabinets: {
      description: 'List every kind of security hole the arcade knows. Each has a skill to read and a toy program to practise on.',
      input: {},
      run: async () => (await loadAll()).map(({ name, hole, title, level }) => `${name}: ${hole}. "${title}", level ${level} (${LEVELS[level]})`).join('\n'),
    },
    read_skill: {
      description: 'Read how to find, confirm and fix one kind of security hole. Read it before you judge code for that hole.',
      input: { cabinet },
      run: async ({ cabinet }) => read(findName(cabinet), 'skill.md'),
    },
    look: {
      description:
        'Search a project on this computer for lines that deserve a closer look. Returns leads, not findings: each comes with a question to answer by reading the code around it. Only reads, never runs anything.',
      input: { folder: text('The folder or file to search. Leave it out for the current project') },
      optional: ['folder'],
      run: async ({ folder = '.' }) => {
        const top = projectFolder ?? process.cwd();
        const path = resolve(top, folder);
        const inside = relative(top, path);
        if (inside.startsWith('..') || isAbsolute(inside)) throw new Error(`Only the current project can be searched: ${top}`);
        const { files, leads } = await look(path);
        const lines = leads.slice(0, MOST_LEADS).map(lead => `[${lead.cabinet}] ${lead.file}:${lead.line}\n  ${lead.code}\n  ${lead.ask}`);
        const more = leads.length > MOST_LEADS ? `\n\n${leads.length - MOST_LEADS} more are not shown. Search one folder at a time.` : '';
        return `${files} files searched, ${leads.length} leads. Tests and installed packages were left out.\n\n${lines.join('\n')}${more}`;
      },
    },
    play: {
      description: 'Start a toy program with a security hole. Shows the story, the goal and the source code. Then type into it with send. All of it is pretend: there is no network and no real system behind it.',
      input: { cabinet },
      run: async ({ cabinet }) => {
        const about = await loadAbout(findName(cabinet));
        playing = about;
        game = start(await loadTarget(about.name));
        return `${about.title} (level ${about.level})\n${about.story}\nGoal: ${about.goal}\n\nThe machine says:\n${game.send('help')}\n\ntarget.js:\n${read(about.name, 'target.js')}`;
      },
    },
    send: {
      description: `Type lines into the running toy program and get its answers, in order. Up to ${MOST_LINES} lines at once, for attacks that need many tries.`,
      input: { lines: { type: 'array', items: { type: 'string' }, description: 'The lines to type' } },
      run: async ({ lines }) => {
        const current = running();
        if (!Array.isArray(lines) || !lines.length) throw new Error('lines has to be a list with at least one text');
        if (lines.length > MOST_LINES) throw new Error(`That is more than ${MOST_LINES} lines`);
        const answers = lines.map(line => `> ${line}\n${current.send(line)}`);
        if (current.won) {
          score(playing.name).broken = true;
          answers.push(`You got the flag in ${current.moves - 1} moves. The hole is "${playing.hole}" (CWE-${playing.cwe}). Next, close it with submit_fix.`);
        }
        return answers.join('\n');
      },
    },
    hint: {
      description: 'Get the next hint for the running toy program. There are three.',
      input: {},
      run: async () => {
        running();
        const used = score(playing.name);
        const hint = playing.hints[Math.min(used.hints, playing.hints.length - 1)];
        used.hints = Math.min(used.hints + 1, playing.hints.length);
        return hint;
      },
    },
    submit_fix: {
      description:
        'Hand in the full text of target.js with the hole closed. It is tested in a sandbox: every known attack must fail, and normal use must still work. It may only import from ../../lib/.',
      input: { cabinet, code: text('The full source code of your fixed program') },
      run: async ({ cabinet, code }) => {
        const name = findName(cabinet);
        const results = await judgeCode(name, String(code));
        const ok = results.every(result => result.ok);
        if (ok) score(name).fixed = true;
        const lines = results.map(({ ok, what, why }) => `${ok ? 'ok' : 'NO'}  ${what}${why ? `\n    ${why}` : ''}`);
        return `${lines.join('\n')}\n\n${ok ? 'The hole is closed.' : 'Not yet. Change the code and hand it in again.'}`;
      },
    },
    scorecard: {
      description: 'Show which cabinets were broken and fixed in this session, and how many hints that took.',
      input: {},
      run: async () => {
        if (!scores.size) return 'Nothing played yet.';
        const yes = value => (value ? 'yes' : 'no');
        return [...scores].map(([name, { broken, fixed, hints }]) => `${name}: broken ${yes(broken)}, fixed ${yes(fixed)}, hints ${hints}`).join('\n');
      },
    },
  };

  return {
    tools: Object.entries(TOOLS).map(([name, { description, input, optional = [] }]) => ({
      name,
      description,
      inputSchema: {
        type: 'object',
        properties: input,
        required: Object.keys(input).filter(key => !optional.includes(key)),
      },
    })),
    async call(name, values = {}) {
      if (!Object.hasOwn(TOOLS, name)) throw new Error(`There is no tool called ${name}`);
      return TOOLS[name].run(values);
    },
  };
}

/** Answers one JSON-RPC message. Returns nothing for notifications, which do not get an answer. */
export async function answer(player, { id, method, params }) {
  if (id === undefined || id === null) return;
  const reply = body => ({ jsonrpc: '2.0', id, ...body });
  switch (method) {
    case 'initialize':
      return reply({
        result: {
          protocolVersion: PROTOCOLS.includes(params?.protocolVersion) ? params.protocolVersion : PROTOCOLS[0],
          capabilities: { tools: {} },
          serverInfo: { name: 'pwncade', version: JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8')).version },
        },
      });
    case 'ping':
      return reply({ result: {} });
    case 'tools/list':
      return reply({ result: { tools: player.tools } });
    case 'tools/call':
      try {
        return reply({ result: { content: [{ type: 'text', text: await player.call(params?.name, params?.arguments) }] } });
      } catch (error) {
        // Claude reads this and can try again
        return reply({ result: { content: [{ type: 'text', text: error.message }], isError: true } });
      }
    default:
      return reply({ error: { code: -32601, message: `Unknown method: ${method}` } });
  }
}

export async function serveMcp() {
  const player = createPlayer();
  for await (const line of createInterface({ input: process.stdin })) {
    if (!line.trim()) continue;
    let message;
    try {
      message = JSON.parse(line);
    } catch {
      console.log(JSON.stringify({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'That line is not JSON' } }));
      continue;
    }
    const reply = await answer(player, message);
    if (reply) console.log(JSON.stringify(reply));
  }
}
