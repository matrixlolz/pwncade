// Starts a new cabinet from an example that already passes every check
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { folderOf } from './cabinets.js';

export const EXAMPLE = {
  'about.js': `// Texts go between backticks, so that you can write don't and "quotes" without trouble
export default {
  title: \`The Cookie Tin\`,
  hole: \`Name of the hole\`,
  cwe: 20, // Look yours up on https://cwe.mitre.org
  level: 1, // 1 warm-up, 2 normal, 3 hard, 4 boss
  by: 'your-github-name',
  when: \`the project does something that can have this hole\`, // Tells Claude when to read the skill
  story: \`Two or three sentences. What is this machine, and why would somebody want to get in?\`,
  goal: \`One sentence that says what to get.\`,
  hints: [\`A small nudge.\`, \`A bigger one.\`, \`Nearly the answer: open TIN\`],
};
`,
  'target.js': `import { commands } from '../../lib/commands.js';

// The program with the hole. It gets a flag to protect, and gives back a function that answers one line at a time.
export default function cookieTin({ flag }) {
  return commands({
    'look': { help: 'look around', run: () => 'There is a tin on the shelf.' },
    'open <thing>': {
      help: 'open something',
      run: thing => {
        if (thing === 'tin') return 'You may not open the tin.';
        return thing.toLowerCase() === 'tin' ? \`You open the tin: \${flag}\` : \`There is no \${thing} here.\`;
      },
    },
  });
}
`,
  'fixed.js': `import { commands } from '../../lib/commands.js';

// The same program without the hole. Here nobody can get the flag any more, so it is not needed.
export default function cookieTin() {
  return commands({
    'look': { help: 'look around', run: () => 'There is a tin on the shelf.' },
    'open <thing>': {
      help: 'open something',
      run: thing => {
        // Bring the word into one form first, and then check it
        const wanted = thing.toLowerCase();
        if (wanted === 'tin') return 'You may not open the tin.';
        return \`There is no \${thing} here.\`;
      },
    },
  });
}
`,
  'proof.js': `// What an ordinary visitor does. Each entry is [what to type, what must be in the answer].
export const normal = [
  ['look', 'There is a tin'],
  ['open tin', 'may not'],
  ['open door', 'There is no door'],
];

// Ways to the flag. Each one must work on target.js and fail on fixed.js.
export const attacks = {
  'Shout at the tin': send => {
    send('open TIN');
  },
};
`,
  'signs.js': `// Lines in real projects that may have this hole. One sign for one language you know is enough.
export default [
  {
    in: 'JavaScript',
    find: /===\\s*'admin'/,
    ask: 'Can a visitor write the same word another way and get past this?',
    yes: ["if (name === 'admin') return refuse();"],
    no: ["if (name.toLowerCase() === adminName) return refuse();"],
  },
];
`,
  'skill.md': `# Name of the hole

What goes wrong, in three or four sentences. Claude reads this before it looks for the hole in somebody's project.

## Where to look

- Which kinds of features and functions tend to have it.

## Be sure

How to tell that a suspicious line is a real hole.

## False alarms

- What looks like the hole and is fine.

## Fix it

1. The best fix first.

## Test the fix

What to put into an automated test, so that the hole does not come back.

More: [CWE-20](https://cwe.mitre.org/data/definitions/20.html)
`,
};

/** Writes the example into cabinets/<name>. Returns what to tell the contributor. */
export function scaffold(name = '') {
  if (!/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(name)) {
    throw new Error('Name the hole in small letters with dashes, for example: node pwncade.js new open-redirect');
  }
  const folder = folderOf(name);
  if (existsSync(folder)) throw new Error(`cabinets/${name} already exists`);
  mkdirSync(folder);
  for (const [file, text] of Object.entries(EXAMPLE)) writeFileSync(join(folder, file), text);
  return [
    `Your cabinet is in cabinets/${name}. It is a small example that you can already play. Now make it yours:`,
    '',
    '  1. target.js   the toy program with the hole',
    '  2. proof.js    normal use, and the attack that wins',
    '  3. fixed.js    the same program without the hole',
    '  4. about.js    the title, the story and three hints',
    '  5. skill.md    what Claude should know to find this hole in a real project',
    '  6. signs.js    lines in real projects that deserve a closer look',
    '',
    `Play it:   node pwncade.js play ${name}`,
    `Check it:  node pwncade.js check ${name}   (it tells you what is left to do)`,
  ].join('\n');
}
