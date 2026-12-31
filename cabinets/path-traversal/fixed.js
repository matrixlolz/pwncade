import { commands } from '../../lib/commands.js';

const FOLDER = '/shop/posters/';

/** '/shop/posters/../office' -> '/shop/office', the way a real computer reads a path */
function resolve(path) {
  const parts = [];
  for (const part of path.split('/')) {
    if (part === '..') parts.pop();
    else if (part && part !== '.') parts.push(part);
  }
  return `/${parts.join('/')}`;
}

export default function posterShop({ flag }) {
  const files = new Map([
    ['/shop/posters/cat.txt', '=^.^=  Hang in there!'],
    ['/shop/posters/rocket.txt', '|==>  To the moon'],
    ['/shop/posters/50% off.txt', 'Everything must go'],
    ['/shop/office/safe.txt', `Code for the safe: ${flag}`],
  ]);

  return commands({
    'posters': { help: 'list the posters', run: () => 'cat.txt, rocket.txt, 50%25%20off.txt' },
    'show <name>': {
      help: 'look at a poster. Write a space in its name as %20',
      run: name => {
        // Work out where the name leads first, then check that this is still inside the folder
        const wanted = decodeURIComponent(name);
        const path = resolve(FOLDER + wanted);
        if (!path.startsWith(FOLDER)) return `There is no poster called ${wanted}.`;
        return files.get(path) ?? `There is no poster called ${wanted}.`;
      },
    },
  });
}
