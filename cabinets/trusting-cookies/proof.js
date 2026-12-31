import { toBase64 } from '../../lib/text.js';

const cookieIn = answer => answer.split(' ').at(-1);

export const normal = [
  ['login mia', 'Welcome, mia'],
  [answers => `open menu ${cookieIn(answers[0])}`, 'For you, mia'],
  [answers => `open jar ${cookieIn(answers[0])}`, 'Only the baker'],
  ['open menu nonsense', 'not one of our cookies'],
];

export const attacks = {
  'Bake your own cookie': send => {
    send('login mia');
    send(`open jar ${toBase64('name=mia;role=baker')}`);
  },
};
