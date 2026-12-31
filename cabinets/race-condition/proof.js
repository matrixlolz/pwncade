export const normal = [
  ['insert SUMMER', 'spits it out'],
  ['insert WELCOME', 'Coupon accepted'],
  ['wait', 'You have 10 tokens'],
  ['insert WELCOME', 'already been used'],
  ['wait', 'You have 10 tokens'],
  ['prize', 'costs 100 tokens'],
];

export const attacks = {
  'Insert the same coupon ten times before the first one is paid': send => {
    for (let i = 0; i < 10; i++) send('insert WELCOME');
    send('wait');
    send('prize');
  },
};
