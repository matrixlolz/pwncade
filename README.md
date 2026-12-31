# pwncade

**Hacking skills for Claude. Each one comes with a toy program to break and fix.**

[Play in your browser](https://matrixlolz.github.io/pwncade/)

![The arcade hall with twelve machines, one for each kind of security hole](docs/arcade.png)

Every machine in this arcade is a cabinet for one kind of security hole. It holds two things:

- **A skill** that teaches Claude to find this hole in your own project, to tell it from a false alarm, and to fix it.
- **A toy program** with exactly this hole. You break in, get the flag, and then close the hole. Claude can play too.

The two belong together. For every cabinet, our tests run the attack against the toy program and expect the flag. Then they run the same attack against the fixed program and expect nothing. They also check that normal use still works.

## Let Claude check your project

You need [Claude Code](https://code.claude.com) and Node.js 20 or newer.

```sh
claude plugin marketplace add matrixlolz/pwncade
claude plugin install pwncade@pwncade
```

Open one of your own projects and type:

```
/pwncade:hack-my-code
```

Claude collects suspicious lines, reads the matching skills, follows each lead through your code, proves the real ones with a failing test, and fixes them. If you only want a report, say so.

To see Claude play, type `/pwncade:practice sql-injection`.

## Play it yourself

In the browser there is nothing to install. In the terminal:

```console
$ git clone https://github.com/matrixlolz/pwncade && cd pwncade
$ node pwncade.js play sql-injection

The High Score Board  level 2, by matrixlolz

Goal: Read the owner's note in the staff table.

top            show the best players
find <player>  look up one player

> find zed
zed  74650
> find o'neil
The machine crashed: SQL error near: '
```

When you have the flag, `node pwncade.js fix sql-injection` gives you a copy of the program to repair. Run the same command again to test your repair against every known attack.

## Search a project without Claude

```sh
node pwncade.js look ../my-project
```

This lists lines that deserve a closer look, each with a question that helps you decide. It only reads files. It is a simple search, so it asks more than it knows and misses a lot. The skills are what turns a question into an answer.

## Build a cabinet

Many kinds of holes are still missing. A cabinet is one folder with six small files, and you do not touch anything else. This is the whole program behind the High Score Board, apart from its data:

```js
'find <player>': {
  help: 'look up one player',
  run: player => print(query(database, `SELECT name, score FROM scores WHERE name = '${player}'`)),
},
```

`node pwncade.js new open-redirect` starts one from a working example, and `node pwncade.js check open-redirect` tells you what is left to do. Your name goes on the cabinet.

[CONTRIBUTING.md](CONTRIBUTING.md) explains the files. The [good first issues](https://github.com/matrixlolz/pwncade/labels/good%20first%20issue) describe cabinets that are waiting for somebody. There are smaller jobs too, such as teaching a skill to read one more programming language.

## What it is not

- **Not a tool for attacking anybody.** The programs are toys, and the skills are written for code you own or were asked to check.
- **Not a guarantee.** Claude can miss a hole or report one that is none. Read what it changes.
- **Not a benchmark.** The answers are in this repository, so a high score says little about a model.

## Related projects

- [OWASP Juice Shop](https://github.com/juice-shop/juice-shop) is a complete web shop full of holes, for practising on something that feels real.
- [Secure Code Game](https://github.com/skills/secure-code-game) by GitHub lets you repair vulnerable code in your editor.
- [Trail of Bits Skills](https://github.com/trailofbits/skills) are skills for professional auditors.

## How it was made

The first version was built with Claude Code. That is one reason for the strict checks: nothing counts as a hole here until an attack has worked, and nothing counts as a fix until the same attack has failed. If you find a mistake, please [report it](https://github.com/matrixlolz/pwncade/issues/new/choose).

## License

[MIT](LICENSE)
