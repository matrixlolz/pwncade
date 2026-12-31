import { commands } from '../../lib/commands.js';

export default function cookieJar({ flag, secret }) {
  // The shop remembers who is who. The cookie is only a random number that points to that memory.
  const visitors = new Map();

  return commands({
    'login <name>': {
      help: 'say who you are and get a cookie',
      run: name => {
        const cookie = secret();
        visitors.set(cookie, { name, role: 'visitor' });
        return `Welcome, ${name}. Your cookie: ${cookie}`;
      },
    },
    'open <what> <cookie>': {
      help: 'open the menu or the jar. Show your cookie',
      run: (what, cookie) => {
        const visitor = visitors.get(cookie);
        if (!visitor) return 'That is not one of our cookies.';
        if (what === 'menu') return `For you, ${visitor.name}: bread, buns and pie.`;
        if (what !== 'jar') return 'We only have a menu and a jar.';
        return visitor.role === 'baker' ? `The recipe says: ${flag}` : 'Only the baker may open the jar.';
      },
    },
  });
}
