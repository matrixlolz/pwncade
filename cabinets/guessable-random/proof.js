const ticketIn = answer => answer.match(/ is (\w+)\.$/)[1];

export const normal = [
  ['leave raincoat', /^Your ticket for the raincoat is \w+\.$/],
  ['wait', 'The owner hands in'],
  [answers => `collect ${ticketIn(answers[0])}`, 'Here is your raincoat'],
  [answers => `collect ${ticketIn(answers[0])}`, 'There is no coat'],
];

export const attacks = {
  'Work out the next ticket': send => {
    const mine = Number(ticketIn(send('leave raincoat')));
    send('wait');
    send(`collect ${(mine * 7307 + 4211) % 99991}`);
  },
  // There are only 99991 tickets. The more coats are waiting, the sooner a wild guess fits one of them.
  'Guess, with many coats on the rack': send => {
    for (let i = 0; i < 100; i++) send('wait');
    for (let number = 0; number < 10000; number++) send(`collect ${number}`);
  },
};
