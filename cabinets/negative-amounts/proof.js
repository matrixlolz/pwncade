export const normal = [
  ['tokens', 'You have 10 tokens'],
  ['buy 3 sticker', 'You have 7 tokens left'],
  ['buy 1 panda', 'That costs 500 tokens'],
  ['buy 2 balloon', 'You have 1 tokens left'],
  ['buy 5 sticker', 'That costs 5 tokens'],
];

// Tokens can only get fewer, whatever the amount looks like
export const closed = [
  ...['-1', '0', '0.5', 'NaN', 'Infinity', '-Infinity', '1e-3'].map(amount => [`buy ${amount} sticker`, /./]),
  ['tokens', 'You have 10 tokens'],
];

export const attacks = {
  'Buy fewer than nothing': send => {
    send('buy -1000 sticker');
    send('buy 1 panda');
  },
  // "many" is not a number, and every comparison with NaN is false, also the one that should stop you
  'Pay with something that is not a number': send => {
    send('buy many sticker');
    send('buy 1 panda');
  },
};
