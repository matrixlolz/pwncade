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
        // Other people's lockers get the same answer as empty ones, so nobody learns which numbers are in use
        if (locker?.owner !== 'you') return 'You have no locker with that number.';
        return `You find ${locker.thing}.`;
      },
    },
  });
}
