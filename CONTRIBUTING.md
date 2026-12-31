# Contributing

The most useful thing you can add is a cabinet: one kind of security hole, as a toy program to play and a skill that teaches Claude to find it in real projects.

You need [Node.js](https://nodejs.org) 20 or newer. There is nothing to install.

```sh
node pwncade.js play sql-injection   # see how a cabinet feels
npm test                             # run all checks
```

## Ways to help

| What | How big |
| --- | --- |
| Teach a skill one more programming language | A few lines in one `signs.js` |
| Find a second way into a cabinet | A few lines in one `proof.js`, and maybe a better `fixed.js` |
| Build a cabinet | One new folder with six small files |
| Improve the arcade itself | See the issues with the label `arcade` |

The [good first issues](https://github.com/matrixlolz/pwncade/labels/good%20first%20issue) describe one job each, step by step. Please leave a comment when you take one, and take one at a time, so that others find something too. You can also bring your own idea: if the hole is not in `cabinets/` yet and nobody has opened an issue for it, go ahead.

## Build a cabinet

```sh
node pwncade.js new open-redirect     # a small example that already works
node pwncade.js play open-redirect
node pwncade.js check open-redirect   # tells you what is left to do
```

Name the folder after the hole, and the machine after something you would find in an arcade, on a fair or in a small shop. Then change the six files:

| File | What is in it |
| --- | --- |
| `target.js` | The toy program with the hole |
| `fixed.js` | The same program without the hole, with as few changes as possible |
| `proof.js` | What normal visitors do, and the attacks that win |
| `about.js` | Title, story, goal, level, three hints, your GitHub name, and for which projects the skill is worth reading |
| `skill.md` | What Claude needs to know to find, confirm and fix this hole in a real project |
| `signs.js` | Lines in real code that deserve a closer look |

You do not have to edit any list. The arcade finds the folder by itself.

### The program

`target.js` gets an `arcade` object and gives back a function that answers one line of text at a time. `commands` from `lib/commands.js` does the parsing and writes the help.

```js
import { commands } from '../../lib/commands.js';

export default function cookieTin({ flag, random, secret }) {
  return commands({
    'open <thing>': { help: 'open something', run: thing => `You open the ${thing}.` },
  });
}
```

- `flag` is the text the player wants. It is different in every game.
- `random()` gives a number from 0 up to 1. Use it instead of `Math.random()`, so that the tests can repeat a game.
- `secret(length)` gives letters and digits that nobody can guess. It stands for the secure random function of a real language.

A good program is short enough to read on one screen (about 50 lines), has **one** hole, and works like something real. The player sees the code, so the fun is in noticing the mistake, not in guessing.

`lib/` has a tiny SQL database, SHA-256, HMAC and text conversions. If you need something else that others could use too, add it there with a test.

### The proof

```js
export const normal = [
  ['open door', 'You open the door'],               // what to type, and what must be in the answer
  [answers => `open ${answers[0]}`, /door/],        // or work it out from earlier answers, and use a pattern
];

export const attacks = {
  'Shout at the tin': send => {
    send('open TIN');
  },
};
```

The checks play every attack on `target.js`, where it must get the flag, and on `fixed.js`, where it must fail. They do this in three different games, so an attack cannot contain a fixed secret. An attack can also work the flag out and give it back with `return`.

Players write their own fixes, and the same proof judges them. So think of the lazy fix that blocks only your own words, and add a second attack that gets around it. If something must be true of every good fix, add a list called `closed`, written like `normal`. See `cabinets/race-condition/proof.js` for one. In `normal`, expect only the words that matter, because a good fix may phrase a refusal differently.

### The skill

Claude reads `skill.md` before it judges somebody's code. It needs these parts: `Where to look`, `Be sure`, `False alarms`, `Fix it` and `Test the fix`. The most valuable part is usually `False alarms`, because a wrong report costs people time. Write in your own words, and name the functions to look for in the languages you know. If you are new to this, take `cabinets/race-condition/skill.md` as a model and write down what building the cabinet has taught you. It can stay short, and at most 6000 characters.

For `about.js`, the longest texts are 30 characters for the title, 40 for the hole, 120 for the goal, 140 for `when` and 400 for the story. Write them between backticks, so that you can use `don't`.

### The signs

```js
{
  in: 'Python',
  find: /\brandom\.randint\(/,
  ask: 'Is this number a key to something?',
  yes: ['code = random.randint(1000, 9999)'],   // lines it must find
  no: ['code = secrets.randbelow(10000)'],      // lines it must leave alone
}
```

`node pwncade.js look <folder>` shows these lines to people, and Claude uses them as leads. The languages are `C#`, `Go`, `Java` (also Kotlin), `JavaScript` (also TypeScript), `PHP`, `Python`, `Ruby` and `Rust`. One sign for one language is enough to start with. A sign looks at one line at a time. Try yours on a real project before you open the pull request, because a sign that fires everywhere helps nobody.

## House rules

- **Toys only.** A cabinet may teach how a kind of hole works. It may not contain a working attack on a real product, malware, real addresses or real credentials.
- **Code in a cabinet only calculates.** It imports from `lib/` and nowhere else, and it does not touch files, the network or other programs. The checks look for words such as `fetch`, `process` or `document`, so do not use them as names for your own variables.
- **No packages.** Everybody should be able to start within a minute.
- **Your own words.** Do not copy puzzles or texts from elsewhere.

Before you try a pull request from somebody else, read its files. They are programs.

## Using AI tools

You are welcome to use Claude or another tool, and [AGENTS.md](AGENTS.md) has notes for it. You are the author, though: play your cabinet yourself, make sure that you can explain the hole and the fix, and say in the pull request which tool helped.

## Your pull request

Run `npm test`, then open the pull request. On your first one, GitHub holds the checks until a maintainer starts them. That happens to everyone and says nothing about your change. A maintainer plays the cabinet, reads the skill and merges it, or tells you what to change.

By contributing, you agree that your work is published under the [MIT license](LICENSE).
