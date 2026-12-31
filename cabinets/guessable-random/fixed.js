import { commands } from '../../lib/commands.js';

export default function coatCheck({ flag, secret }) {
  const coats = new Map();

  const handIn = coat => {
    // Made by the secure random generator, and long enough that trying them all is hopeless
    const number = secret(20);
    coats.set(number, coat);
    return number;
  };

  return commands({
    'leave <coat>': { help: 'hand in a coat', run: coat => `Your ticket for the ${coat} is ${handIn(coat)}.` },
    'wait': {
      help: 'let the next person in the queue hand in a coat',
      run: () => {
        handIn(`long black coat with a card in the pocket: ${flag}`);
        return 'The owner hands in a long black coat and puts the ticket away.';
      },
    },
    'collect <ticket>': {
      help: 'swap a ticket for a coat',
      run: number => {
        const coat = coats.get(number);
        coats.delete(number);
        return coat ? `Here is your ${coat}.` : 'There is no coat with that ticket.';
      },
    },
  });
}
