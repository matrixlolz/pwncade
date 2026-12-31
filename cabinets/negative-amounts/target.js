import { commands } from '../../lib/commands.js';

const PRICES = { sticker: 1, balloon: 3, panda: 500 };

export default function changeMachine({ flag }) {
  let tokens = 10;

  return commands({
    'tokens': { help: 'count your tokens', run: () => `You have ${tokens} tokens.` },
    'buy <amount> <prize>': {
      help: 'swap tokens for a sticker (1), a balloon (3) or the panda (500)',
      run: (amount, prize) => {
        if (!Object.hasOwn(PRICES, prize)) return 'We have a sticker, a balloon and a panda.';
        const cost = Number(amount) * PRICES[prize];
        if (cost > tokens) return `That costs ${cost} tokens. You have ${tokens}.`;
        tokens -= cost;
        if (prize === 'panda' && Number(amount) >= 1) return `The panda hands you a card: ${flag}`;
        return `Here you go: ${amount} x ${prize}. You have ${tokens} tokens left.`;
      },
    },
  });
}
