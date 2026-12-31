export default {
  title: 'The Coat Check',
  hole: 'Guessable random numbers',
  cwe: 338,
  level: 2,
  by: 'matrixlolz',
  when: 'the project makes tokens, codes, session ids, keys or links that nobody should guess',
  story: 'Hand in your coat and get a ticket with a random number. The owner of the arcade always comes right after you, and there is something in the pocket.',
  goal: "Pick up the owner's coat.",
  hints: [
    'Hand in two coats and compare the numbers with the formula in nextTicket.',
    'The "random" number is worked out from the last one. If you know one, you know the next.',
    'Hand in a coat, type wait, then work out (your ticket * 7307 + 4211) % 99991 and collect that one.',
  ],
};
