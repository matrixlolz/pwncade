export default {
  title: 'The Poster Shop',
  hole: 'Path traversal',
  cwe: 22,
  level: 2,
  by: 'matrixlolz',
  when: 'the project opens, saves or deletes files, or unpacks archives',
  story: 'The shop shows posters from a folder on its computer. The office next door uses the same computer and keeps the safe code in /shop/office/safe.txt. Somebody already tried to climb out of the poster folder, so the shop now removes every ../ it sees.',
  goal: 'Read /shop/office/safe.txt.',
  hints: [
    'show ../office/safe.txt does not work, because ../ is removed. But it is only removed once.',
    'What is left of ....// after somebody takes the ../ out of its middle?',
    'Type show ....//office/safe.txt. There is a second way too: look at the order in which the shop cleans and decodes the name.',
  ],
};
