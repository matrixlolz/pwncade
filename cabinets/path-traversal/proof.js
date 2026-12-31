export const normal = [
  ['posters', 'cat.txt'],
  ['show cat.txt', 'Hang in there!'],
  ['show 50%25%20off.txt', 'Everything must go'],
  ['show dog.txt', 'There is no poster called dog.txt'],
  ['show ../office/safe.txt', 'There is no poster'],
];

export const attacks = {
  // Taking the ../ out of the middle of ....// leaves another ../
  'Hide one ../ inside another': send => {
    send('show ....//office/safe.txt');
  },
  // The shop cleans the name first and decodes it afterwards
  'Write the dots as %2e': send => {
    send('show %2e%2e/office/safe.txt');
  },
};
