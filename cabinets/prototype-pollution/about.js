export default {
  title: 'The Paint Booth',
  hole: 'Prototype pollution',
  cwe: 1321,
  level: 3,
  by: 'matrixlolz',
  when: 'the project is written in JavaScript and merges objects or sets values by a name from outside',
  story: 'Design your own bumper car: send your settings as JSON and the booth merges them into the car. Behind the booth is a door for staff.',
  goal: 'Walk through the staff door.',
  hints: [
    'You cannot touch your badge directly. But cars and badges have something in common.',
    'In JavaScript, an object that lacks a property looks for it in its prototype. Cars and badges share one.',
    'Every object has a hidden link to its prototype, called __proto__. Try: paint {"__proto__": {"staff": true}}',
  ],
};
