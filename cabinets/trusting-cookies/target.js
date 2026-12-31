import { commands } from '../../lib/commands.js';
import { fromBase64, toBase64 } from '../../lib/text.js';

export default function cookieJar({ flag }) {
  return commands({
    'login <name>': {
      help: 'say who you are and get a cookie',
      run: name => `Welcome, ${name}. Your cookie: ${toBase64(`name=${name};role=visitor`)}`,
    },
    'open <what> <cookie>': {
      help: 'open the menu or the jar. Show your cookie',
      run: (what, cookie) => {
        const visitor = Object.fromEntries(
          fromBase64(cookie)
            .split(';')
            .map(part => part.split('=')),
        );
        if (!visitor.name) return 'That is not one of our cookies.';
        if (what === 'menu') return `For you, ${visitor.name}: bread, buns and pie.`;
        if (what !== 'jar') return 'We only have a menu and a jar.';
        return visitor.role === 'baker' ? `The recipe says: ${flag}` : 'Only the baker may open the jar.';
      },
    },
  });
}
