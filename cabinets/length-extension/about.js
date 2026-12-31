export default {
  title: 'The Loyalty Card',
  hole: 'Hash used as a signature',
  cwe: 327,
  level: 4,
  by: 'matrixlolz',
  when: 'the project signs links, cookies, messages or requests',
  story: 'Your card has 10 points on it, and the shop signs every card so that nobody can add more: sha256(secret + card). The secret has 16 letters and is impossible to guess. The big prize costs 9999 points.',
  goal: 'Show a card with at least 9999 points.',
  hints: [
    'You do not need the secret. A SHA-256 hash is the state of the machine after the last block, and you can go on from there.',
    'The hash covers secret + card + padding. Take the padding along as part of the card and add &points=9999 behind it.',
    'lib/sha256.js has both parts: padding(length) and sha256Bytes(data, { state, length }). The state is the old signature in 8 numbers of 32 bits, and the length is 16 + card + padding.',
  ],
};
