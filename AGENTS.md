# Notes for AI agents that work on this repository

Read [CONTRIBUTING.md](CONTRIBUTING.md) first. In short:

- Plain JavaScript for Node.js 20 and current browsers. No packages, no build step, no TypeScript.
- `lib/`, `cabinets/`, `src/game.js`, `src/judge.js` and `src/rules.js` run in the browser too, so they must not use anything from Node.js.
- `npm test` runs everything. `node pwncade.js check <cabinet>` checks one cabinet and explains what is wrong.
- A cabinet is a toy. It must not contain a working attack on a real product, malware, real addresses or real credentials.
- The program in `target.js` has one deliberate hole. Do not fix it there. The fix belongs in `fixed.js`.
- Change `fixed.js` as little as possible compared with `target.js`, so that people can see what the fix is.
- Do not add a cabinet to any list. The arcade finds the folders by itself.
- Write for people who read English as a second language: short sentences, common words.
