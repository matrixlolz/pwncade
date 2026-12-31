import { commands } from '../../lib/commands.js';
import { hmacSha256 } from '../../lib/sha256.js';
import { fromBytes, fromHex, toBytes, toHex } from '../../lib/text.js';

export default function loyaltyCard({ flag, secret }) {
  const key = secret(16);
  // HMAC is made for signing with a secret. It hashes twice, so nobody can continue the result.
  const sign = card => hmacSha256(key, card);

  return commands({
    'join <name>': {
      help: 'get a card with 10 points',
      run: name => {
        const card = toBytes(`name=${name.replace(/[&=]/g, '')}&points=10`);
        return `Your card: ${toHex(card)} ${sign(card)}`;
      },
    },
    'show <card> <signature>': {
      help: 'show your card at the counter. Both parts are hex',
      run: (hex, signature) => {
        const card = fromHex(hex);
        if (sign(card) !== signature) return 'This card is fake!';
        // name=mia&points=10 -> { name: 'mia', points: '10' }. If a word comes twice, the last one counts.
        const { name, points } = Object.fromEntries(fromBytes(card).split('&').map(part => part.split('=')));
        if (Number(points) >= 9999) return `The big prize is yours, ${name}: ${flag}`;
        return `Hello ${name}, you have ${points} points. The big prize costs 9999.`;
      },
    },
  });
}
