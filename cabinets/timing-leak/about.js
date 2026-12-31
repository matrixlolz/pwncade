export default {
  title: 'The Strength Tester',
  hole: 'Timing leak',
  cwe: 208,
  level: 3,
  by: 'matrixlolz',
  when: 'the project compares signatures, tokens, keys or codes, or has its own login',
  story: 'Hit the right 8 digits and the bell rings. The machine never tells you how close you were. It only shows how long it had to think.',
  goal: 'Ring the bell.',
  hints: [
    'Try 00000000, 10000000, 20000000 and so on. One of them takes a little longer.',
    'The machine compares digit by digit and stops at the first wrong one. More time means more right digits.',
    'Find the first digit by its time, keep it, and go on with the second. That is 80 tries at most, not 100 million.',
  ],
};
