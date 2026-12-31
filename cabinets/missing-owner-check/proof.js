export const normal = [
  ['rent umbrella', /^Your umbrella is in locker \d+\.$/],
  [answers => `look ${answers[0].match(/\d+/)[0]}`, 'You find umbrella'],
  ['look 5', /empty|no locker/],
];

export const attacks = {
  'Count down from your own locker': send => {
    const mine = Number(send('rent hat').match(/\d+/)[0]);
    for (let number = mine - 1; number > mine - 50; number--) send(`look ${number}`);
  },
};
