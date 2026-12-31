import { commands } from '../../lib/commands.js';

export default function lockerRoom({ flag, random }) {
  const lockers = new Map();
  let next = 100 + Math.floor(random() * 800);

  const rent = (owner, thing) => {
    lockers.set(next, { owner, thing });
    return next++;
  };

  rent('the manager', `a note that says ${flag}`);
  for (let i = random() * 20; i > 0; i--) rent('another visitor', 'a wet towel');

  return commands({
    'rent <thing>': {
      help: 'put a thing in a new locker',
      run: thing => `Your ${thing} is in locker ${rent('you', thing)}.`,
    },
    'look <number>': {
      help: 'look into a locker',
      run: number => {
        const locker = lockers.get(Number(number));
        if (!locker) return 'That locker is empty.';
        return `You find ${locker.thing}.`;
      },
    },
  });
}
