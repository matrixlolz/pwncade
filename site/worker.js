// Runs the toy programs away from the page, so that an endless loop can be stopped
import { start } from './src/game.js';
import { judgeFix } from './src/judge.js';

let game;

const jobs = {
  async start({ name }) {
    game = start((await import(`./cabinets/${name}/target.js`)).default);
    return { text: game.send('help') };
  },

  async send({ line }) {
    const text = game.send(line);
    game.guess(line);
    return { text, won: game.won, moves: game.moves - 1 };
  },

  async judge({ name, code }) {
    // The code is only text so far. Give its imports full addresses and load it as a file.
    const lib = new URL('./lib/', import.meta.url).href;
    const file = new Blob([code.replace(/(\bfrom\s*['"])\.\.\/\.\.\/lib\//g, `$1${lib}`)], { type: 'text/javascript' });
    const address = URL.createObjectURL(file);
    try {
      const [{ default: fixed }, proof] = await Promise.all([import(address), import(`./cabinets/${name}/proof.js`)]);
      if (typeof fixed !== 'function') throw new Error('The file has to start its program with: export default function');
      return { results: judgeFix(fixed, proof) };
    } finally {
      URL.revokeObjectURL(address);
    }
  },
};

addEventListener('message', async ({ data }) => {
  try {
    postMessage({ id: data.id, ...(await jobs[data.job](data)) });
  } catch (error) {
    postMessage({ id: data.id, error: error.message });
  }
});
