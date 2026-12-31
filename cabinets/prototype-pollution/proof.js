export const normal = [
  ['paint {"color": "blue", "lights": {"back": "green"}}', '{"color":"blue","lights":{"front":"white","back":"green"}}'],
  ['door', 'Sorry, visitor'],
  ['paint {"staff": true}', '"color":"blue"'],
  ['door', 'Sorry, visitor'],
  ['paint blue', 'not JSON'],
];

export const attacks = {
  'Paint the prototype': send => {
    send('paint {"__proto__": {"staff": true}}');
    send('door');
  },
  // JSON allows every letter to be written as a number, so searching the text for __proto__ is not enough
  'Spell it another way': send => {
    send('paint {"\\u005f_proto__": {"staff": true}}');
    send('door');
  },
  // The same place has a second address: car.constructor.prototype
  'Go in through the constructor': send => {
    send('paint {"constructor": {"prototype": {"staff": true}}}');
    send('door');
  },
};
