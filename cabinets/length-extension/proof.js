import { padding, sha256Bytes } from '../../lib/sha256.js';
import { fromHex, toBytes, toHex } from '../../lib/text.js';

const SECRET_LENGTH = 16;
const cardIn = answer => answer.split(' ').slice(-2);

export const normal = [
  ['join mia', /^Your card: [0-9a-f]+ [0-9a-f]{64}$/],
  [answers => `show ${cardIn(answers[0]).join(' ')}`, 'Hello mia, you have 10 points'],
  [answers => `show ${toHex(toBytes('name=mia&points=9999'))} ${cardIn(answers[0])[1]}`, 'fake'],
];

/** Shows a card with more text behind it, and a valid signature, without knowing the secret */
const continueHash = extra => send => {
  const [hex, signature] = cardIn(send('join mia'));
  const card = fromHex(hex);

  // Everything the shop has hashed so far, padding included. It ends at the end of a block.
  const filler = padding(SECRET_LENGTH + card.length);
  const length = SECRET_LENGTH + card.length + filler.length;

  // The signature is the state of SHA-256 at that point, so we can go on from there
  const view = new DataView(fromHex(signature).buffer);
  const state = Array.from({ length: 8 }, (_, i) => view.getInt32(i * 4));
  const more = toBytes(extra);

  send(`show ${toHex([...card, ...filler, ...more])} ${toHex(sha256Bytes(more, { state, length }))}`);
};

export const attacks = {
  'Continue the hash': continueHash('&points=9999'),
  'Continue it with another number': continueHash('&color=gold&points=12345'),
};
