import { brokenRules } from './src/rules.js';

const REPOSITORY = 'https://github.com/matrixlolz/pwncade';
const FIRST_ISSUES = `${REPOSITORY}/labels/good%20first%20issue`;
const LEVELS = ['', 'warm-up', 'normal', 'hard', 'boss'];
const main = document.getElementById('main');

/** el('a', { href: '#/' }, 'Home') -> <a href="#/">Home</a>. Text is always added as text, never as HTML. */
function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (value === undefined || value === false) continue;
    if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
    else if (key === 'class') node.className = value;
    else node.setAttribute(key, value === true ? '' : value);
  }
  node.append(...children.flat().filter(child => child !== undefined && child !== false));
  return node;
}

// What the player has done so far. It stays in this browser.
const memory = {
  read(key, otherwise) {
    try {
      return JSON.parse(localStorage.getItem(`pwncade:${key}`)) ?? otherwise;
    } catch {
      return otherwise;
    }
  },
  write(key, value) {
    try {
      localStorage.setItem(`pwncade:${key}`, JSON.stringify(value));
    } catch {
      // Private windows may refuse. The game works without it.
    }
  },
};
const progress = name => memory.read(`progress:${name}`, {});
const achieve = (name, what) => memory.write(`progress:${name}`, { ...progress(name), [what]: true });

/** A worker that gets one job at a time and is stopped if it takes too long */
function createMachine(seconds) {
  let worker;
  let lastId = 0;
  const stop = () => {
    worker?.terminate();
    worker = undefined;
  };
  const run = job =>
    new Promise((resolve, reject) => {
      worker ??= new Worker(new URL('./worker.js', import.meta.url), { type: 'module' });
      const id = ++lastId;
      const done = () => {
        clearTimeout(timer);
        worker?.removeEventListener('message', listen);
        worker?.removeEventListener('error', fail);
      };
      const listen = ({ data }) => {
        if (data.id !== id) return;
        done();
        if (data.error) reject(new Error(data.error));
        else resolve(data);
      };
      const fail = event => {
        done();
        reject(new Error(event.message || 'The machine did not start'));
      };
      const timer = setTimeout(() => {
        done();
        stop();
        reject(new Error(`It took longer than ${seconds} seconds and was stopped`));
      }, seconds * 1000);
      worker.addEventListener('message', listen);
      worker.addEventListener('error', fail);
      worker.postMessage({ id, ...job });
    });
  return { run, stop };
}

const fetchText = async address => {
  const response = await fetch(address);
  if (!response.ok) throw new Error(`${address} could not be loaded`);
  return response.text();
};

let cabinets;
let leave = () => {};

// ---------------------------------------------------------------- The hall with all the cabinets

const buttons = level =>
  el('span', { class: 'panel', 'aria-hidden': 'true' }, el('i', { class: 'stick' }), [1, 2, 3, 4].map(n => el('i', { class: n <= level ? 'button on' : 'button' })));

/** Neighbours in the hall get different colors */
const colorOf = name => `color-${(cabinets.findIndex(cabinet => cabinet.name === name) % 6) + 1}`;

function card({ name, title, hole, goal, level, by }) {
  const { broken, fixed } = progress(name);
  const state = fixed ? 'Broken and fixed' : broken ? 'Broken, not fixed yet' : '';
  return el(
    'li',
    {},
    el(
      'a',
      { class: `cabinet ${colorOf(name)}`, href: `#/${name}` },
      el('span', { class: 'marquee' }, title),
      el('span', { class: 'screen' }, el('b', {}, hole), el('span', {}, state || goal)),
      buttons(level),
      el('span', { class: 'door' }, `${LEVELS[level]}, by ${by}`),
    ),
  );
}

function showHall() {
  const next = cabinets.find(({ name }) => !progress(name).fixed) ?? cabinets[0];
  const command = text => el('pre', {}, el('code', {}, text));
  document.title = 'pwncade: hacking skills for Claude, and an arcade to practise them';
  main.replaceChildren(
    el(
      'section',
      { class: 'intro' },
      el('h1', {}, 'Break it. Fix it. Then let Claude find it in your code.'),
      el('p', {}, 'Each machine is a tiny program with one real kind of security hole. Get the flag, close the hole, and see the skill that teaches Claude to look for it.'),
      el(
        'p',
        { class: 'actions' },
        el('a', { class: 'go', href: `#/${next.name}` }, `Play ${next.title}`),
        el('a', { href: FIRST_ISSUES }, 'Build a cabinet'),
      ),
    ),
    el(
      'ul',
      { class: 'hall' },
      cabinets.map(card),
      el('li', {}, el('a', { class: 'cabinet empty', href: FIRST_ISSUES }, el('span', { class: 'marquee' }, 'Your cabinet'), el('span', { class: 'screen' }, 'This spot is free. Pick a hole that is missing and build its machine.'))),
    ),
    el(
      'section',
      { id: 'claude', class: 'claude' },
      el('h2', {}, 'Give it to Claude'),
      el('p', {}, 'The same machines come as a Claude Code plugin, together with a skill for each hole. You need Node.js 20 or newer.'),
      command('claude plugin marketplace add matrixlolz/pwncade\nclaude plugin install pwncade@pwncade'),
      el('p', {}, 'Then ask in one of your own projects:'),
      command('/pwncade:hack-my-code'),
    ),
  );
}

// ---------------------------------------------------------------- One cabinet

/** Shows the few parts of Markdown that the skills use. Builds nodes, so nothing in the text can become HTML. */
function markdown(text) {
  const inline = part =>
    part.split(/(``.+?``|`[^`]+`|\*\*[^*]+\*\*|\[[^\]]+\]\(https:\/\/[^)\s]+\))/).map(piece => {
      if (/^``.+``$/.test(piece)) return el('code', {}, piece.slice(2, -2).trim());
      if (/^`.+`$/.test(piece)) return el('code', {}, piece.slice(1, -1));
      if (/^\*\*.+\*\*$/.test(piece)) return el('strong', {}, piece.slice(2, -2));
      const link = piece.match(/^\[([^\]]+)\]\((https:\/\/[^)\s]+)\)$/);
      return link ? el('a', { href: link[2] }, link[1]) : piece;
    });
  return text
    .trim()
    .split(/\n{2,}/)
    .map(block => {
      const heading = block.match(/^(#+) (.+)$/);
      if (heading) return el(heading[1].length === 1 ? 'h2' : 'h3', {}, inline(heading[2]));
      if (/^(-|\d+\.) /.test(block)) {
        const items = block.split(/\n(?=(?:-|\d+\.) )/).map(item => el('li', {}, inline(item.replace(/^(-|\d+\.) /, ''))));
        return el(block.startsWith('-') ? 'ul' : 'ol', {}, items);
      }
      return el('p', {}, inline(block));
    });
}

/** Buttons that switch between panels, usable with the arrow keys */
function tabs(panels) {
  const names = Object.keys(panels);
  const select = (name, focus) => {
    for (const other of names) {
      const on = other === name;
      heads[other].setAttribute('aria-selected', on);
      heads[other].tabIndex = on ? 0 : -1;
      bodies[other].hidden = !on;
    }
    if (focus) heads[name].focus();
  };
  const heads = Object.fromEntries(
    names.map((name, i) => [
      name,
      el(
        'button',
        {
          type: 'button',
          role: 'tab',
          id: `tab-${i}`,
          'aria-controls': `panel-${i}`,
          onclick: () => select(name),
          onkeydown: event => {
            const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
            if (step) select(names[(i + step + names.length) % names.length], true);
          },
        },
        name,
      ),
    ]),
  );
  const bodies = Object.fromEntries(
    names.map((name, i) => [name, el('div', { role: 'tabpanel', id: `panel-${i}`, 'aria-labelledby': `tab-${i}` }, panels[name])]),
  );
  select(names[0]);
  return { node: el('div', { class: 'bench' }, el('div', { role: 'tablist', 'aria-label': 'Workbench' }, Object.values(heads)), Object.values(bodies)), select };
}

async function showCabinet(about) {
  const { name, title, hole, cwe, level, by, story, goal, hints } = about;
  document.title = `${title} - pwncade`;
  main.replaceChildren(el('p', { class: 'quiet' }, `Switching on ${title}…`));

  const [source, solution, skill] = await Promise.all(
    ['target.js', 'fixed.js', 'skill.md'].map(file => fetchText(`cabinets/${name}/${file}`)),
  );

  const machine = createMachine(5);
  leave = () => machine.stop();

  // The machine on the left
  const log = el('div', { class: 'log', role: 'log', 'aria-label': 'What the machine says', tabindex: '0' });
  const input = el('input', { id: 'line', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', enterkeyhint: 'send' });
  const banner = el('div', { class: 'banner', role: 'status' });
  const print = (text, kind = 'answer') => {
    log.append(el('p', { class: kind }, text));
    log.scrollTop = log.scrollHeight;
  };
  const past = [];
  let recall = 0;

  const switchOn = async () => {
    log.replaceChildren();
    banner.replaceChildren();
    try {
      print((await machine.run({ job: 'start', name })).text);
    } catch (error) {
      print(error.message, 'trouble');
    }
  };

  const type = async event => {
    event.preventDefault();
    const line = input.value.trim();
    if (!line) return;
    past.push(line);
    recall = past.length;
    input.value = '';
    print(`> ${line}`, 'typed');
    try {
      const { text, won, moves } = await machine.run({ job: 'send', line });
      print(text);
      if (won) {
        achieve(name, 'broken');
        banner.replaceChildren(
          el('strong', {}, `You got the flag in ${moves} ${moves === 1 ? 'move' : 'moves'}.`),
          ` The hole is called ${hole} (CWE-${cwe}). `,
          el('button', { type: 'button', onclick: () => bench.select('Fix it', true) }, 'Now close it'),
        );
      }
    } catch (error) {
      print(`${error.message}. The machine starts again.`, 'trouble');
      await machine.run({ job: 'start', name }).catch(() => {});
    }
  };

  input.addEventListener('keydown', event => {
    const step = { ArrowUp: -1, ArrowDown: 1 }[event.key];
    if (!step || !past.length) return;
    event.preventDefault();
    recall = Math.max(0, Math.min(past.length, recall + step));
    input.value = past[recall] ?? '';
  });

  // Hints, one at a time
  const hintList = el('ol', { class: 'hints' });
  const more = el(
    'button',
    {
      type: 'button',
      onclick: () => {
        hintList.append(el('li', {}, hints[hintList.children.length]));
        if (hintList.children.length === hints.length) more.remove();
        else more.textContent = 'Another hint';
      },
    },
    'Give me a hint',
  );

  // The workbench where the hole gets closed
  const editor = el('textarea', { id: 'editor', spellcheck: 'false', autocapitalize: 'off', rows: '24', wrap: 'off' });
  editor.value = memory.read(`draft:${name}`, source);
  editor.addEventListener('input', () => memory.write(`draft:${name}`, editor.value));
  const verdict = el('ul', { class: 'verdict', role: 'status' });
  const ours = el('details', {}, el('summary', {}, 'Show our fix'), el('pre', {}, el('code', {}, solution)));

  const test = async event => {
    const button = event.currentTarget;
    button.disabled = true;
    verdict.replaceChildren(el('li', {}, 'Testing…'));
    verdict.scrollIntoView({ block: 'nearest' });
    let results;
    const problems = brokenRules(editor.value);
    const judge = createMachine(10);
    try {
      results = problems.length
        ? [{ ok: false, what: 'The code follows the house rules', why: problems.join('\n') }]
        : (await judge.run({ job: 'judge', name, code: editor.value })).results;
    } catch (error) {
      results = [{ ok: false, what: 'The code runs', why: error.message }];
    }
    judge.stop();
    button.disabled = false;
    verdict.replaceChildren(
      ...results.map(({ ok, what, why }) => el('li', { class: ok ? 'ok' : 'no' }, el('strong', {}, ok ? 'Yes: ' : 'No: '), what, why && el('span', { class: 'why' }, why))),
    );
    if (results.every(({ ok }) => ok)) {
      achieve(name, 'fixed');
      verdict.append(el('li', { class: 'done' }, 'The hole is closed. The Skill tab shows how Claude looks for it in real projects.'));
      ours.open = true;
    }
    verdict.scrollIntoView({ block: 'nearest' }); // The editor is tall, so on many screens the verdict is below the edge
  };

  const bench = tabs({
    Code: [el('p', {}, 'This is the whole program. The mistake is in here.'), el('pre', {}, el('code', {}, source))],
    Hints: [hintList, more],
    'Fix it': [
      el('label', { for: 'editor' }, 'Change the program so that the attack fails and normal use still works.'),
      editor,
      el(
        'p',
        { class: 'actions' },
        el('button', { type: 'button', class: 'go', onclick: test }, 'Test my fix'),
        el(
          'button',
          {
            type: 'button',
            onclick: () => {
              editor.value = source;
              memory.write(`draft:${name}`, source);
              verdict.replaceChildren();
            },
          },
          'Start over',
        ),
      ),
      verdict,
      ours,
    ],
    Skill: [el('div', { class: 'skill' }, markdown(skill))],
  });

  main.replaceChildren(
    el('p', {}, el('a', { href: '#/' }, 'Back to the hall')),
    el(
      'div',
      { class: `play ${colorOf(name)}` },
      el(
        'section',
        { class: 'machine' },
        el('h1', { class: 'marquee' }, title),
        el('p', { class: 'story' }, story),
        el('p', { class: 'goal' }, el('strong', {}, 'Goal: '), goal),
        log,
        el('form', { onsubmit: type }, el('label', { for: 'line' }, 'Type here'), input, el('button', { class: 'go' }, 'Enter')),
        banner,
        el(
          'p',
          { class: 'door' },
          `Level ${level}, ${LEVELS[level]}. Built by `,
          el('a', { href: `https://github.com/${encodeURIComponent(by)}` }, by),
          '. ',
          el('button', { type: 'button', onclick: switchOn }, 'Restart the machine'),
        ),
      ),
      bench.node,
    ),
  );
  await switchOn();
  input.focus({ preventScroll: true });
}

// ---------------------------------------------------------------- Getting around

async function route() {
  leave();
  leave = () => {};
  const name = location.hash.match(/^#\/([a-z0-9-]+)$/)?.[1];
  try {
    cabinets ??= JSON.parse(await fetchText('cabinets.json'));
    const about = cabinets.find(cabinet => cabinet.name === name);
    if (about) await showCabinet(about);
    else showHall();
    if (location.hash === '#claude') document.getElementById('claude').scrollIntoView();
    else scrollTo(0, 0);
  } catch (error) {
    main.replaceChildren(el('p', { class: 'trouble' }, `Something is wrong with the machines: ${error.message}. Reload the page to try again.`));
  }
}

addEventListener('hashchange', route);
route();
