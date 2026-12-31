export default {
  title: 'The Locker Room',
  hole: 'Missing owner check',
  cwe: 639,
  level: 1,
  by: 'matrixlolz',
  when: 'the project has accounts and shows, changes or deletes things by their id',
  story: 'The swimming pool rents out lockers by number. The manager was the first customer this morning and left something interesting inside.',
  goal: "Look into the manager's locker.",
  hints: [
    'Rent a locker and look at its number. Then rent another one.',
    'Lockers are handed out in order, so the manager has a lower number than you.',
    'Nobody checks that a locker is yours. Count down from your own number with look.',
  ],
};
